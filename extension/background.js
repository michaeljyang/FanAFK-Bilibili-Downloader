import { createDownloadOptions } from './src/downloadOptions.js';
import { fetchItemAsDataUrl } from './src/mediaDownload.js';

const REFERER_RULE_ID = 10_001;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== 'DOWNLOAD_ITEMS') return false;

  startDownloads(message.items || [], message.referer || sender.tab?.url, message.taskId)
    .then((downloadIds) => sendResponse({ ok: true, downloadIds }))
    .catch((error) => sendResponse({ ok: false, error: error instanceof Error ? error.message : String(error) }));

  return true;
});

async function startDownloads(items, referer, taskId) {
  if (!Array.isArray(items) || items.length === 0) throw new Error('No download items were provided.');
  await installRefererRule(referer);
  const downloadIds = [];
  for (const item of items) {
    downloadIds.push(await download(item, referer, taskId));
  }
  return downloadIds;
}

async function installRefererRule(referer) {
  if (!referer) return;
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [REFERER_RULE_ID],
    addRules: [{
      id: REFERER_RULE_ID,
      priority: 1,
      action: {
        type: 'modifyHeaders',
        requestHeaders: [
          { header: 'Referer', operation: 'set', value: referer }
        ]
      },
      condition: {
        regexFilter: '^https://[^/]+\\.bilivideo\\.com/',
        resourceTypes: ['main_frame', 'xmlhttprequest', 'media', 'other']
      }
    }]
  });
}

function download(item, referer, taskId) {
  return fetchItemAsDataUrl(fetch, item, (progress) => notifyProgress(taskId, progress))
    .then((dataItem) => chrome.downloads.download(createDownloadOptions(dataItem, referer)));
}

function notifyProgress(taskId, progress) {
  if (!taskId) return;
  chrome.runtime.sendMessage({
    type: 'DOWNLOAD_PROGRESS',
    taskId,
    progress
  }).catch(() => {});
}

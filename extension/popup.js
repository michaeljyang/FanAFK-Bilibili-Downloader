import { buildDownloadItems, normalizePlayInfo } from './src/core.js';
import { setDownloadButtonBusy } from './src/downloadButtonState.js';
import { buildDashNotice, hasDashPair } from './src/dashNotice.js';
import { friendlyErrorMessage } from './src/errorMessage.js';
import { formatProgressLabel } from './src/progressFormat.js';
import { getStreamsFromTab } from './src/messaging.js';

const statusEl = document.querySelector('#status');
const videoEl = document.querySelector('#video');
const titleEl = document.querySelector('#title');
const metaEl = document.querySelector('#meta');
const streamsEl = document.querySelector('#streams');
const unavailableEl = document.querySelector('#unavailable');
const dashNoticeEl = document.querySelector('#dash-notice');
const dashNoticeTextEl = document.querySelector('#dash-notice-text');
const refreshButton = document.querySelector('#refresh');

let currentPayload = null;
let currentTab = null;
let activeDownloadTask = null;

refreshButton.addEventListener('click', loadCurrentVideo);
chrome.runtime.onMessage.addListener((message) => {
  if (message?.type !== 'DOWNLOAD_PROGRESS' || message.taskId !== activeDownloadTask?.id) return;
  const label = formatProgressLabel(message.progress);
  activeDownloadTask.button.textContent = label;
  setStatus(`${label} - ${message.progress.filename}`);
});
loadCurrentVideo();

async function loadCurrentVideo() {
  setStatus('Reading current page...');
  videoEl.hidden = true;
  streamsEl.textContent = '';
  unavailableEl.textContent = '';
  hideDashNotice();

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id || !tab.url?.includes('bilibili.com/video/')) {
      setStatus('Open a Bilibili video page first.');
      return;
    }
    currentTab = tab;

    const response = await getStreamsFromTab(chrome, tab);
    if (!response?.ok) throw new Error(response?.error || 'Could not read stream info.');

    currentPayload = response.payload;
    renderPayload(currentPayload);
  } catch (error) {
    setStatus(error instanceof Error ? error.message : String(error));
  }
}

function renderPayload(payload) {
  const normalizedGroups = payload.playurls.map((playurl) => normalizePlayInfo({
    title: payload.title,
    bvid: payload.bvid,
    playurl
  }));
  const streams = mergeStreams(normalizedGroups.flatMap((group) => group.streams));
  const unavailable = mergeUnavailable(normalizedGroups.flatMap((group) => group.unavailable), streams);

  titleEl.textContent = payload.title;
  metaEl.textContent = `${payload.bvid}${payload.owner ? ` - ${payload.owner}` : ''}`;
  videoEl.hidden = false;

  if (streams.length === 0) {
    setStatus('No downloadable streams were returned.');
    return;
  }

  setStatus(`Found ${streams.length} downloadable stream(s).`);
  streamsEl.replaceChildren(...streams.map((stream) => renderStream(stream)));
  renderUnavailable(unavailable);
}

function renderStream(stream) {
  const row = document.createElement('article');
  row.className = 'stream';

  const name = document.createElement('div');
  name.className = 'stream-name';

  const label = document.createElement('div');
  label.className = 'stream-label';
  label.textContent = `${stream.label} - ${stream.kind === 'dash' ? 'DASH' : 'MP4'}`;

  const detail = document.createElement('div');
  detail.className = 'stream-detail';
  detail.textContent = describeStream(stream);

  name.append(label, detail);

  const copy = document.createElement('button');
  copy.type = 'button';
  copy.textContent = 'Copy';
  copy.addEventListener('click', async () => {
    const links = buildDownloadItems(stream).map((item) => item.url).join('\n');
    await navigator.clipboard.writeText(links);
    setStatus('Links copied.');
  });

  const download = document.createElement('button');
  download.type = 'button';
  download.className = 'primary';
  download.textContent = 'Download';
  download.addEventListener('click', async () => {
    const items = buildDownloadItems(stream);
    const taskId = crypto.randomUUID();
    activeDownloadTask = { id: taskId, button: download };
    setDownloadButtonBusy(download, true);
    hideDashNotice();
    try {
      await downloadStream(stream, items, taskId);
      showDashNotice(items);
    } catch (error) {
      setStatus(friendlyErrorMessage(error instanceof Error ? error.message : String(error)));
    } finally {
      setDownloadButtonBusy(download, false);
      if (activeDownloadTask?.id === taskId) activeDownloadTask = null;
    }
  });

  row.append(name, copy, download);
  return row;
}

async function downloadStream(stream, items, taskId) {
  setStatus(stream.kind === 'dash' ? 'Fetching video and audio...' : 'Fetching media...');
  const response = await chrome.runtime.sendMessage({
    type: 'DOWNLOAD_ITEMS',
    items,
    referer: currentPayload?.pageUrl,
    taskId
  });
  if (!response?.ok) throw new Error(response?.error || 'Could not download media.');
  setStatus(stream.kind === 'dash' ? 'Started video and audio file downloads.' : 'Started file download.');
}

function describeStream(stream) {
  const parts = [];
  if (stream.width && stream.height) parts.push(`${stream.width}x${stream.height}`);
  if (stream.bandwidth) parts.push(`${Math.round(stream.bandwidth / 1000)} kbps`);
  if (stream.codecs) parts.push(stream.codecs);
  if (stream.kind === 'dash' && stream.audio?.url) parts.push('audio and video are separate');
  return parts.join(' - ') || 'single video file';
}

function mergeStreams(streams) {
  const bestByKey = new Map();
  for (const stream of streams) {
    const key = `${stream.kind}:${stream.quality}:${stream.codecs || ''}`;
    const existing = bestByKey.get(key);
    if (!existing || (stream.bandwidth || 0) > (existing.bandwidth || 0)) {
      bestByKey.set(key, stream);
    }
  }
  return [...bestByKey.values()].sort((a, b) => b.quality - a.quality || (b.bandwidth || 0) - (a.bandwidth || 0));
}

function mergeUnavailable(unavailable, streams) {
  const available = new Set(streams.map((stream) => stream.quality));
  const seen = new Set();
  return unavailable.filter((item) => {
    if (available.has(item.quality) || seen.has(item.quality)) return false;
    seen.add(item.quality);
    return true;
  });
}

function renderUnavailable(items) {
  if (items.length === 0) {
    unavailableEl.textContent = '';
    return;
  }
  unavailableEl.className = 'unavailable';
  unavailableEl.textContent = `Advertised but no direct stream returned: ${items.map((item) => item.label).join(', ')}`;
}

function showDashNotice(items) {
  if (!hasDashPair(items)) return;
  dashNoticeTextEl.textContent = buildDashNotice(items);
  dashNoticeEl.hidden = false;
}

function hideDashNotice() {
  dashNoticeTextEl.textContent = '';
  dashNoticeEl.hidden = true;
}

function setStatus(message) {
  statusEl.textContent = message;
}

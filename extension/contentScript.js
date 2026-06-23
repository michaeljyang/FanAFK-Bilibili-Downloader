const FETCH_REQUEST = 'fan-afk-bili-fetch';
const FETCH_RESULT = 'fan-afk-bili-result';
const BLOB_REQUEST = 'fan-afk-bili-fetch-blob';
const BLOB_RESULT = 'fan-afk-bili-blob-result';

injectPageFetcher();

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'GET_BILI_STREAMS') {
    handleGetStreams(sendResponse);
    return true;
  }

  if (message?.type === 'DOWNLOAD_ITEMS_IN_PAGE') {
    downloadItemsInPage(message.items || [])
      .then((count) => sendResponse({ ok: true, count }))
      .catch((error) => sendResponse({ ok: false, error: error instanceof Error ? error.message : String(error) }));
    return true;
  }

  return false;
});

function handleGetStreams(sendResponse) {
  const bvid = parseBvidFromUrl(location.href);
  if (!bvid) {
    sendResponse({ ok: false, error: 'Open a Bilibili video page first.' });
    return;
  }

  const requestId = crypto.randomUUID();
  const timeoutId = setTimeout(() => {
    cleanup();
    sendResponse({ ok: false, error: 'Timed out while asking the page for stream links.' });
  }, 15000);

  function handleResult(event) {
    if (event.source !== window || event.data?.type !== FETCH_RESULT || event.data.requestId !== requestId) return;
    cleanup();
    sendResponse(event.data.ok ? { ok: true, payload: event.data.payload } : { ok: false, error: event.data.error });
  }

  function cleanup() {
    clearTimeout(timeoutId);
    window.removeEventListener('message', handleResult);
  }

  window.addEventListener('message', handleResult);
  window.postMessage({ type: FETCH_REQUEST, requestId, bvid }, '*');
}

async function downloadItemsInPage(items) {
  if (!Array.isArray(items) || items.length === 0) throw new Error('No download items were provided.');
  for (const item of items) {
    const blob = await fetchBlobInPage(item.url);
    triggerBlobDownload(blob, item.filename);
  }
  return items.length;
}

function fetchBlobInPage(url) {
  const requestId = crypto.randomUUID();

  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      cleanup();
      reject(new Error('Timed out while downloading media in the page.'));
    }, 120000);

    function handleResult(event) {
      if (event.source !== window || event.data?.type !== BLOB_RESULT || event.data.requestId !== requestId) return;
      cleanup();
      if (!event.data.ok) {
        reject(new Error(event.data.error || 'Page media download failed.'));
        return;
      }
      resolve(event.data.payload.blob);
    }

    function cleanup() {
      clearTimeout(timeoutId);
      window.removeEventListener('message', handleResult);
    }

    window.addEventListener('message', handleResult);
    window.postMessage({ type: BLOB_REQUEST, requestId, url }, '*');
  });
}

function triggerBlobDownload(blob, filename) {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.documentElement.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
}

function injectPageFetcher() {
  if (document.documentElement.dataset.fanAfkBiliFetcherInjected) return;
  document.documentElement.dataset.fanAfkBiliFetcherInjected = 'true';
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('pageFetcher.js');
  script.async = false;
  (document.head || document.documentElement).appendChild(script);
  script.remove();
}

function parseBvidFromUrl(url) {
  const match = String(url).match(/\/video\/(BV[0-9A-Za-z]+)/);
  return match ? match[1] : null;
}

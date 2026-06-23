const STREAMS_MESSAGE = { type: 'GET_BILI_STREAMS' };

export function isReceivingEndError(error) {
  return String(error?.message || error).includes('Receiving end does not exist');
}

export async function getStreamsFromTab(chromeApi, tab) {
  try {
    return await chromeApi.tabs.sendMessage(tab.id, STREAMS_MESSAGE);
  } catch (error) {
    if (!isReceivingEndError(error)) throw error;
    await chromeApi.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['contentScript.js']
    });
    return chromeApi.tabs.sendMessage(tab.id, STREAMS_MESSAGE);
  }
}

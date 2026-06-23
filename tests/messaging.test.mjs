import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getStreamsFromTab,
  isReceivingEndError
} from '../extension/src/messaging.js';

test('isReceivingEndError detects missing content script connection errors', () => {
  assert.equal(isReceivingEndError(new Error('Could not establish connection. Receiving end does not exist.')), true);
  assert.equal(isReceivingEndError(new Error('Other failure')), false);
});

test('getStreamsFromTab injects content script and retries when receiving end is missing', async () => {
  const calls = [];
  const chromeApi = {
    tabs: {
      async sendMessage(tabId, message) {
        calls.push(['sendMessage', tabId, message.type]);
        if (calls.filter(([name]) => name === 'sendMessage').length === 1) {
          throw new Error('Could not establish connection. Receiving end does not exist.');
        }
        return { ok: true, payload: { bvid: 'BV1', playurls: [] } };
      }
    },
    scripting: {
      async executeScript(details) {
        calls.push(['executeScript', details.target.tabId, details.files.join(',')]);
      }
    }
  };

  const response = await getStreamsFromTab(chromeApi, { id: 9 });

  assert.equal(response.ok, true);
  assert.deepEqual(calls, [
    ['sendMessage', 9, 'GET_BILI_STREAMS'],
    ['executeScript', 9, 'contentScript.js'],
    ['sendMessage', 9, 'GET_BILI_STREAMS']
  ]);
});

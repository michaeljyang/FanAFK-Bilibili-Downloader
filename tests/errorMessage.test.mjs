import test from 'node:test';
import assert from 'node:assert/strict';

import { friendlyErrorMessage } from '../extension/src/errorMessage.js';

test('friendlyErrorMessage explains stale or blocked Bilibili links', () => {
  assert.equal(
    friendlyErrorMessage('HTTP 403 while fetching video.mp4'),
    'B 站拒绝了这个下载链接，刷新页面后再试一次。'
  );
  assert.equal(
    friendlyErrorMessage('HTTP 412 while fetching video.mp4'),
    '这个链接被 B 站风控拦截了，刷新页面或稍后再试。'
  );
});

test('friendlyErrorMessage explains network and generic failures', () => {
  assert.equal(
    friendlyErrorMessage('Failed to fetch'),
    '网络请求失败，请确认页面能正常播放后再试。'
  );
  assert.equal(
    friendlyErrorMessage('Something unexpected'),
    '下载失败：Something unexpected'
  );
});

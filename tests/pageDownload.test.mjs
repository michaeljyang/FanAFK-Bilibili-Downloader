import test from 'node:test';
import assert from 'node:assert/strict';

import { buildPageDownloadRequest } from '../extension/src/pageDownload.js';

test('buildPageDownloadRequest creates a page download message with items and referer', () => {
  assert.deepEqual(
    buildPageDownloadRequest(
      [{ url: 'https://example.test/video.mp4', filename: 'Video.mp4' }],
      'https://www.bilibili.com/video/BV1'
    ),
    {
      type: 'DOWNLOAD_ITEMS_IN_PAGE',
      items: [{ url: 'https://example.test/video.mp4', filename: 'Video.mp4' }],
      referer: 'https://www.bilibili.com/video/BV1'
    }
  );
});

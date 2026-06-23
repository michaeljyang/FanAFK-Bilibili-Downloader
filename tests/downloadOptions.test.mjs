import test from 'node:test';
import assert from 'node:assert/strict';

import { createDownloadOptions } from '../extension/src/downloadOptions.js';

test('createDownloadOptions asks Chrome where to save without unsafe request headers', () => {
  assert.deepEqual(
    createDownloadOptions(
      {
        url: 'https://example.test/video.mp4',
        filename: 'Video [BV1] [720P].mp4'
      },
      'https://www.bilibili.com/video/BV1'
    ),
    {
      url: 'https://example.test/video.mp4',
      filename: 'Video [BV1] [720P].mp4',
      saveAs: true,
      conflictAction: 'uniquify'
    }
  );
});

test('createDownloadOptions omits headers when no referer is available', () => {
  assert.deepEqual(
    createDownloadOptions({
      url: 'https://example.test/video.mp4',
      filename: 'Video [BV1] [720P].mp4'
    }),
    {
      url: 'https://example.test/video.mp4',
      filename: 'Video [BV1] [720P].mp4',
      saveAs: true,
      conflictAction: 'uniquify'
    }
  );
});

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildDownloadItems,
  normalizePlayInfo,
  parseBvidFromUrl,
  sanitizeFileName
} from '../extension/src/core.js';

test('parseBvidFromUrl finds BV id in Bilibili video URLs', () => {
  assert.equal(
    parseBvidFromUrl('https://www.bilibili.com/video/BV1miVj6fEeH?spm_id_from=333.788'),
    'BV1miVj6fEeH'
  );
});

test('sanitizeFileName removes Windows-hostile filename characters', () => {
  assert.equal(sanitizeFileName('a<b>:c"d/e\\f|g?h*'), 'a b  c d e f g h');
});

test('normalizePlayInfo exposes single-file MP4 streams with quality labels', () => {
  const info = normalizePlayInfo({
    title: 'Example',
    bvid: 'BV123',
    playurl: {
      data: {
        quality: 64,
        durl: [{ url: 'https://example.test/video.mp4', size: 42 }],
        support_formats: [
          { quality: 80, new_description: '1080P' },
          { quality: 64, new_description: '720P' }
        ]
      }
    }
  });

  assert.deepEqual(info.streams.map((stream) => stream.quality), [64]);
  assert.equal(info.streams[0].label, '720P');
  assert.equal(info.unavailable[0].label, '1080P');
});

test('normalizePlayInfo exposes DASH video streams and audio streams separately', () => {
  const info = normalizePlayInfo({
    title: 'Dash Example',
    bvid: 'BV456',
    playurl: {
      data: {
        dash: {
          video: [
            { id: 80, baseUrl: 'https://example.test/1080.m4s', width: 1920, height: 1080, bandwidth: 1000, codecs: 'avc1' },
            { id: 64, base_url: 'https://example.test/720.m4s', width: 1280, height: 720, bandwidth: 800, codecs: 'hev1' }
          ],
          audio: [
            { id: 30280, baseUrl: 'https://example.test/audio.m4s', bandwidth: 128000, codecs: 'mp4a.40.2' }
          ]
        },
        support_formats: [
          { quality: 80, new_description: '1080P' },
          { quality: 64, new_description: '720P' }
        ]
      }
    }
  });

  assert.deepEqual(info.streams.map((stream) => stream.quality), [80, 64]);
  assert.equal(info.audio.length, 1);
  assert.equal(info.streams[0].audio.url, 'https://example.test/audio.m4s');
});

test('buildDownloadItems returns one item for MP4 and two items for DASH', () => {
  assert.deepEqual(
    buildDownloadItems({
      title: 'My Video',
      bvid: 'BV789',
      kind: 'mp4',
      label: '720P',
      url: 'https://example.test/video.mp4'
    }),
    [{ url: 'https://example.test/video.mp4', filename: 'My Video [BV789] [720P].mp4' }]
  );

  assert.deepEqual(
    buildDownloadItems({
      title: 'My Video',
      bvid: 'BV789',
      kind: 'dash',
      label: '1080P',
      url: 'https://example.test/video.m4s',
      audio: { url: 'https://example.test/audio.m4s' }
    }),
    [
      { url: 'https://example.test/video.m4s', filename: 'My Video [BV789] [1080P] video.m4s' },
      { url: 'https://example.test/audio.m4s', filename: 'My Video [BV789] [1080P] audio.m4s' }
    ]
  );
});

test('buildDownloadItems does not include folders in suggested filenames', () => {
  const items = buildDownloadItems({
    title: 'Folder Check',
    bvid: 'BV000',
    kind: 'mp4',
    label: '720P',
    url: 'https://example.test/video.mp4'
  });

  assert.equal(items[0].filename.includes('/'), false);
  assert.equal(items[0].filename.includes('\\'), false);
});

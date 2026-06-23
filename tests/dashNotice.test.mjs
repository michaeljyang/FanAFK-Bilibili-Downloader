import test from 'node:test';
import assert from 'node:assert/strict';

import { buildDashNotice, hasDashPair } from '../extension/src/dashNotice.js';

test('hasDashPair detects separate video and audio files', () => {
  assert.equal(hasDashPair([
    { filename: 'Title [BV1] [1080P] video.m4s' },
    { filename: 'Title [BV1] [1080P] audio.m4s' }
  ]), true);
  assert.equal(hasDashPair([{ filename: 'Title [BV1] [720P].mp4' }]), false);
});

test('buildDashNotice explains separated DASH files without command-line instructions', () => {
  assert.equal(
    buildDashNotice([
      { filename: 'Title [BV1] [1080P] video.m4s' },
      { filename: 'Title [BV1] [1080P] audio.m4s' }
    ]),
    '已下载音频和视频两个分离文件。需要成片时，请在剪辑软件里把它们合并；如果想直接播放，建议下载 MP4 档位。'
  );
});

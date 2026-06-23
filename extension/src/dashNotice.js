export function hasDashPair(items) {
  return Boolean(
    items.find((item) => /\s+video\.m4s$/i.test(item.filename)) &&
    items.find((item) => /\s+audio\.m4s$/i.test(item.filename))
  );
}

export function buildDashNotice(items) {
  if (!hasDashPair(items)) return '';
  return '已下载音频和视频两个分离文件。需要成片时，请在剪辑软件里把它们合并；如果想直接播放，建议下载 MP4 档位。';
}

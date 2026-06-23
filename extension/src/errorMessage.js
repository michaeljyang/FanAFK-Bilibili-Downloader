export function friendlyErrorMessage(message) {
  const text = String(message || '');
  if (text.includes('HTTP 403')) return 'B 站拒绝了这个下载链接，刷新页面后再试一次。';
  if (text.includes('HTTP 412')) return '这个链接被 B 站风控拦截了，刷新页面或稍后再试。';
  if (text.includes('Failed to fetch') || text.includes('NetworkError')) {
    return '网络请求失败，请确认页面能正常播放后再试。';
  }
  if (text.includes('No download items')) return '没有可下载的文件。';
  return `下载失败：${text || '未知错误'}`;
}

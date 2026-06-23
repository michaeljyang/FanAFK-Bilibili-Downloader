export function buildPageDownloadRequest(items, referer) {
  return {
    type: 'DOWNLOAD_ITEMS_IN_PAGE',
    items,
    referer
  };
}

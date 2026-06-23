export function createDownloadOptions(item) {
  return {
    url: item.url,
    filename: item.filename,
    saveAs: true,
    conflictAction: 'uniquify'
  };
}

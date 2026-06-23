export function setDownloadButtonBusy(button, isBusy) {
  button.textContent = isBusy ? 'Fetching...' : 'Download';
  button.disabled = isBusy;
}

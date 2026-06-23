import test from 'node:test';
import assert from 'node:assert/strict';

import { setDownloadButtonBusy } from '../extension/src/downloadButtonState.js';

test('setDownloadButtonBusy shows fetching state and disables the button', () => {
  const button = { textContent: 'Download', disabled: false };

  setDownloadButtonBusy(button, true);

  assert.equal(button.textContent, 'Fetching...');
  assert.equal(button.disabled, true);
});

test('setDownloadButtonBusy restores download state and enables the button', () => {
  const button = { textContent: 'Fetching...', disabled: true };

  setDownloadButtonBusy(button, false);

  assert.equal(button.textContent, 'Download');
  assert.equal(button.disabled, false);
});

import test from 'node:test';
import assert from 'node:assert/strict';

import { formatProgressLabel } from '../extension/src/progressFormat.js';

test('formatProgressLabel shows percent when total bytes are known', () => {
  assert.equal(formatProgressLabel({ loaded: 50, total: 100 }), 'Fetching 50%');
});

test('formatProgressLabel shows megabytes when total bytes are unknown', () => {
  assert.equal(formatProgressLabel({ loaded: 2 * 1024 * 1024, total: 0 }), 'Fetching 2.0 MB');
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { digestWindow } from '../server/lib/digest.js';

// Lambda runs in UTC, so reproduce that even on an IST laptop.
process.env.TZ = 'UTC';

test('digest window starts at IST midnight', () => {
  const { start } = digestWindow(new Date('2026-03-11T03:30:00Z'));
  assert.equal(start.toISOString(), '2026-03-09T18:30:00.000Z');
});
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newLog, update } from '../src/attemptLog.ts';
import { attemptPage } from '../src/attemptPage.ts';

const route = { name: 'Blue Whale', holds: 14 };

test('shows the latest attempt beside the one before', () => {
  assert.deepEqual(attemptPage(route, newLog), ['Blue Whale, 14 holds', 'No attempts yet']);

  const first = { day: 'June 3', holds: 9, reachedTop: false };
  const second = { day: 'June 5', holds: 14, reachedTop: true };
  const log = [first, second].reduce(
    (before, attempt) => update(before, { type: 'add', attempt }),
    newLog,
  );
  assert.deepEqual(attemptPage(route, log), [
    'Blue Whale, 14 holds, climbed',
    'Latest: #2, June 5, the top',
    'Compared with: #1, June 3, hold 9',
  ]);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { comparedAttempt, newLog, update, type AttemptLog } from '../src/attemptLog.ts';

const top = { day: 'June 3', holds: 14, reachedTop: true };
const fall = { day: 'June 3', holds: 9, reachedTop: false };

function add(log: AttemptLog, attempt: typeof top, times = 1): AttemptLog {
  return Array.from({ length: times }).reduce<AttemptLog>(
    (before) => update(before, { type: 'add', attempt }),
    log,
  );
}

test('somebody who has reached the top 20 times still sees their next attempt', () => {
  const warmUps = add(newLog, top, 20);
  assert.equal(add(warmUps, fall).attempts.at(-1)?.number, 21);
  const more = add(warmUps, top, 5);
  assert.equal(more.attempts.at(-1)?.number, 25);
  assert.equal(more.attempts.length, 20);
});

test('numbers go on after older attempts are dropped', () => {
  const { attempts } = add(newLog, fall, 45);
  assert.deepEqual(
    attempts.map(({ number }) => number),
    Array.from({ length: 20 }, (_, index) => index + 26),
  );
});

test('only one of two equal attempts is dropped', () => {
  const { attempts } = add(newLog, fall, 21);
  assert.equal(attempts.length, 20);
  assert.equal(attempts[0]?.number, 2);
});

test('an attempt that was picked and then dropped gives way to the one before', () => {
  const picked = update(add(newLog, fall, 20), { type: 'compare', with: 1 });
  assert.equal(comparedAttempt(picked)?.number, 1);
  assert.equal(comparedAttempt(add(picked, fall))?.number, 20);
});

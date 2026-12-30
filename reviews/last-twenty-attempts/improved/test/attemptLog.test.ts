import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  comparedAttempt,
  isClimbed,
  mostAttempts,
  newLog,
  update,
  type AttemptLog,
} from '../src/attemptLog.ts';

function after(log: AttemptLog, reachedTop: boolean): AttemptLog {
  const attempt = { day: 'June 3', holds: reachedTop ? 14 : 9, reachedTop };
  return update(log, { type: 'add', attempt });
}

test('a route is climbed by reaching the top, and stays climbed', () => {
  assert.equal(isClimbed(after(newLog, false)), false);
  const climbed = after(newLog, true);
  assert.equal(isClimbed(climbed), true);
  assert.equal(isClimbed(after(climbed, false)), true);
});

describe('comparing attempts', () => {
  test('has nothing to compare a first attempt with', () => {
    assert.equal(comparedAttempt(newLog), undefined);
    assert.equal(comparedAttempt(after(newLog, true)), undefined);
  });

  test('compares with the attempt before, until the climber picks another', () => {
    let log = newLog;
    for (let i = 0; i < 3; i++) log = after(log, false);
    assert.equal(comparedAttempt(log)?.number, 2);
    log = update(log, { type: 'compare', with: 1 });
    assert.equal(comparedAttempt(log)?.number, 1);
    assert.equal(comparedAttempt(after(log, false))?.number, 1);
  });

  test('goes back to the attempt before once the picked one is dropped', () => {
    let log = update(after(newLog, false), { type: 'compare', with: 1 });
    for (let i = 0; i < mostAttempts; i++) log = after(log, false);
    assert.equal(comparedAttempt(log)?.number, mostAttempts);
  });
});

describe('a long list of attempts', () => {
  test('drops the oldest and keeps the numbers', () => {
    let log = newLog;
    for (let i = 0; i < mostAttempts + 2; i++) log = after(log, false);
    assert.equal(log.attempts.length, mostAttempts);
    assert.equal(log.attempts[0]?.number, 3);
    assert.equal(log.attempts.at(-1)?.number, mostAttempts + 2);
  });

  test('never drops the attempt that reached the top', () => {
    let log = after(newLog, true);
    for (let i = 0; i < mostAttempts + 2; i++) log = after(log, false);
    assert.equal(log.attempts.length, mostAttempts);
    assert.equal(isClimbed(log), true);
  });

  test('makes room for a new attempt when all the others reached the top', () => {
    let log = newLog;
    for (let i = 0; i < mostAttempts; i++) log = after(log, true);
    log = after(log, false);
    assert.equal(log.attempts.length, mostAttempts);
    assert.equal(log.attempts[0]?.number, 1);
    assert.equal(log.attempts.at(-1)?.number, mostAttempts + 1);
  });
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openTestPool } from '../support/testPool.js';

const bookWith = (membersOnly, card) => {
  const { start } = openTestPool();
  const desk = start({ LANES: '6', MEMBERS_ONLY: membersOnly });
  return desk.book({ id: 'R-1', lane: 1, hour: '17:00', card });
};

test('without the setting, everyone can book', () => {
  assert.match(bookWith(undefined), /See you/);
});

test('MEMBERS_ONLY=false lets everyone book', () => {
  assert.match(bookWith('false'), /See you/);
});

test('MEMBERS_ONLY=true only lets members book', () => {
  assert.match(bookWith('true'), /members only/);
  assert.match(bookWith('true', 'M-118'), /See you/);
});

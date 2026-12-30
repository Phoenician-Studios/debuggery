import { expect, it } from 'vitest';
import { firstLevelId } from '../catalog/levels.ts';
import { saveChosenSubjects } from '../explain-it/selfMarks.ts';
import { firstChoice, saveChoice } from '../interview-plan/choice.ts';
import { markRead } from '../lesson-links/readLessons.ts';
import { saveLastOpened } from '../player-progress/lastOpened.ts';
import { replaceSolved } from '../problem-notebook/notebook.ts';
import { inMemoryStore } from '../storage/store.ts';
import { oneOfEach } from '../test/oneOfEach.ts';
import { hasPlayed } from './hasPlayed.ts';

it('is new to somebody who has only opened a lesson', () => {
  const store = inMemoryStore();
  expect(hasPlayed(store)).toBe(false);
  saveLastOpened(store, { kind: 'lesson', id: 'closures' });
  expect(hasPlayed(store)).toBe(false);
  markRead(store, 'closures', true);
  expect(hasPlayed(store)).toBe(true);
});

it('remembers somebody who opened a bug and left', () => {
  const store = inMemoryStore();
  saveLastOpened(store, { kind: 'level', id: firstLevelId });
  expect(hasPlayed(store)).toBe(true);
});

it('remembers somebody with an interview plan', () => {
  const store = inMemoryStore();
  saveChoice(store, firstChoice);
  expect(hasPlayed(store)).toBe(true);
});

it.each(Object.entries(oneOfEach))('remembers somebody who finished a %s', (_kind, { finish }) => {
  const store = inMemoryStore();
  finish(store);
  expect(hasPlayed(store)).toBe(true);
});

const startable = Object.entries(oneOfEach).flatMap(([kind, { start }]) =>
  start ? [{ kind, start }] : [],
);

it.each(startable)('remembers somebody who started a $kind', ({ start }) => {
  const store = inMemoryStore();
  start(store);
  expect(hasPlayed(store)).toBe(true);
});

it('is new to somebody who has only chosen settings', () => {
  const store = inMemoryStore();
  saveChosenSubjects(store, ['java']);
  // Signing in with an empty account saves this.
  replaceSolved(store, []);
  expect(hasPlayed(store)).toBe(false);
});

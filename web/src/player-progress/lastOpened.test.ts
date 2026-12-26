import { expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { lastOpenedKey, loadLastOpened, openedAt, saveLastOpened } from './lastOpened.ts';

it.each([
  [
    { screen: 'level', levelId: 'a' },
    { kind: 'level', id: 'a' },
  ],
  [
    { screen: 'incident', incidentId: 'a' },
    { kind: 'incident', id: 'a' },
  ],
  [
    { screen: 'review', reviewId: 'a' },
    { kind: 'review', id: 'a' },
  ],
  [
    { screen: 'problem', problemId: 'a' },
    { kind: 'problem', id: 'a' },
  ],
  [
    { screen: 'blueprint', blueprintId: 'a' },
    { kind: 'lab', id: 'a' },
  ],
  [
    { screen: 'interview', interviewId: 'a' },
    { kind: 'interview', id: 'a' },
  ],
  [
    { screen: 'lesson', lessonId: 'a' },
    { kind: 'lesson', id: 'a' },
  ],
  [{ screen: 'incidents' }, undefined],
  [{ screen: 'home' }, undefined],
] as const)('knows what %o has open', (route, item) => {
  expect(openedAt(route)).toEqual(item);
});

it('remembers the last one only', () => {
  const store = inMemoryStore();
  expect(loadLastOpened(store)).toBeUndefined();
  saveLastOpened(store, { kind: 'level', id: 'a' });
  saveLastOpened(store, { kind: 'lab', id: 'b' });
  expect(loadLastOpened(store)).toEqual({ kind: 'lab', id: 'b' });
});

it.each(['{', '"level"', '{"kind":"planet","id":"a"}'])('ignores %s', (saved) => {
  const store = inMemoryStore();
  store.setItem(lastOpenedKey, saved);
  expect(loadLastOpened(store)).toBeUndefined();
});

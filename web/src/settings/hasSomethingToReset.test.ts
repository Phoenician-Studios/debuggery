import { expect, it } from 'vitest';
import { firstChoice, saveChoice } from '../interview-plan/choice.ts';
import { saveCurrentPath } from '../paths/currentPath.ts';
import { saveLastOpened } from '../player-progress/lastOpened.ts';
import { inMemoryStore } from '../storage/store.ts';
import { oneOfEach } from '../test/oneOfEach.ts';
import { hasSomethingToReset } from './hasSomethingToReset.ts';

it('has nothing to reset for somebody new', () => {
  expect(hasSomethingToReset(inMemoryStore())).toBe(false);
});

it('counts what the player has started or finished', () => {
  const store = inMemoryStore();
  oneOfEach.problem.start?.(store);
  expect(hasSomethingToReset(store)).toBe(true);
});

it('counts an interview plan', () => {
  const store = inMemoryStore();
  saveChoice(store, firstChoice);
  expect(hasSomethingToReset(store)).toBe(true);
  saveChoice(store, null);
  expect(hasSomethingToReset(store)).toBe(false);
});

it('counts the Path somebody is on', () => {
  const store = inMemoryStore();
  saveCurrentPath(store, 'on-call');
  expect(hasSomethingToReset(store)).toBe(true);
});

it('counts the page that was open last', () => {
  const store = inMemoryStore();
  saveLastOpened(store, { kind: 'level', id: 'pagination-gap' });
  expect(hasSomethingToReset(store)).toBe(true);
});

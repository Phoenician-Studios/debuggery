import { expect, it } from 'vitest';
import { firstChoice, saveChoice } from '../interview-plan/choice.ts';
import { markRead } from '../lesson-links/readLessons.ts';
import { inMemoryStore } from '../storage/store.ts';
import { oneOfEach } from '../test/oneOfEach.ts';
import { saveLastOpened } from './lastOpened.ts';
import { readPlayerProgress, type ItemKind } from './playerProgress.ts';
import { resetPlayerProgress } from './resetPlayerProgress.ts';

const kinds = Object.keys(oneOfEach) as ItemKind[];

it.each(kinds)('knows a new %s from a started and a finished one', (kind) => {
  const { id, start, finish } = oneOfEach[kind];
  const store = inMemoryStore();
  const progress = () => {
    const { stateOf, hasSomethingToReset } = readPlayerProgress(store);
    return [stateOf(kind, id), hasSomethingToReset];
  };

  expect(progress()).toEqual(['new', false]);
  start?.(store);
  expect(progress()).toEqual(start ? ['started', true] : ['new', false]);
  // What was started stays saved, and done wins.
  finish(store);
  expect(progress()).toEqual(['done', true]);
});

it('keeps the kinds apart, because an id only means something within its own', () => {
  const store = inMemoryStore();
  markRead(store, 'debounce', true);
  const { stateOf } = readPlayerProgress(store);
  expect(kinds.filter((kind) => stateOf(kind, 'debounce') !== 'new')).toEqual(['lesson']);
});

it('counts an interview plan as something to reset', () => {
  const store = inMemoryStore();
  saveChoice(store, firstChoice);
  expect(readPlayerProgress(store).hasSomethingToReset).toBe(true);
  saveChoice(store, null);
  expect(readPlayerProgress(store).hasSomethingToReset).toBe(false);
});

it('counts the page that was open last as something to reset', () => {
  const store = inMemoryStore();
  saveLastOpened(store, { kind: 'level', id: 'pagination-gap' });
  expect(readPlayerProgress(store).hasSomethingToReset).toBe(true);
  resetPlayerProgress(store);
  expect(readPlayerProgress(store).hasSomethingToReset).toBe(false);
});

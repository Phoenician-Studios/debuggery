import { expect, it } from 'vitest';
import { markRead } from '../lesson-links/readLessons.ts';
import { inMemoryStore } from '../storage/store.ts';
import { oneOfEach } from '../test/oneOfEach.ts';
import { readPlayerProgress, type ItemKind } from './playerProgress.ts';

const kinds = Object.keys(oneOfEach) as ItemKind[];

it.each(kinds)('knows a new %s from a started and a finished one', (kind) => {
  const { id, start, finish } = oneOfEach[kind];
  const store = inMemoryStore();
  const progress = () => {
    const { stateOf, hasAny } = readPlayerProgress(store);
    return [stateOf(kind, id), hasAny];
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

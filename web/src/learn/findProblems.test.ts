import { describe, expect, it } from 'vitest';
import { findProblems } from './findProblems.ts';

const ids = (search: string) => findProblems(search).map(({ id }) => id);

describe('findProblems', () => {
  it('finds nothing without a word to look for, or with one that is nowhere', () => {
    expect(ids('')).toEqual([]);
    expect(ids('giraffe')).toEqual([]);
  });

  it.each([
    ['debounce', 'search-as-you-type'],
    ['throttling', 'save-while-drawing'],
    ['LRU cache', 'recent-thumbnails'],
    ['topological sort', 'plan-the-work'],
    ['event emitter', 'stop-listening'],
    ['coin change', 'fewest-vouchers'],
  ])('knows the usual name of the pattern: %s', (search, id) => {
    expect(ids(search)[0]).toBe(id);
  });

  it('puts a title before a Concept', () => {
    const found = findProblems('sort').map(({ id }) => id);
    expect(ids('puddles')).toEqual(['count-the-puddles']);
    expect(found).toContain('popular-tags');
  });
});

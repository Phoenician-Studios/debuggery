import { describe, expect, it } from 'vitest';
import type { ItemId } from '../catalog/itemId.ts';
import { howFar, progressOn } from './pathProgress.ts';
import type { Path } from './paths.ts';

const path: Path = {
  id: 'made-up',
  name: 'Made up',
  promise: 'Try the rules on three pages.',
  pages: ['lesson:closures', 'problem:connect-once', 'incident:slow-today'],
};
const whenDone = (...ids: ItemId[]) => progressOn(path, ({ id }) => ids.includes(id));

describe('how far somebody is on a Path', () => {
  it('starts at the first page', () => {
    const { pages, doneCount, left, next } = whenDone();
    expect(pages.map(({ id }) => id)).toEqual(path.pages);
    expect(doneCount).toBe(0);
    expect(left).toEqual(pages);
    expect(next?.id).toBe('lesson:closures');
  });

  it('goes on at the first page that isn’t done, also when a later one is', () => {
    const { doneCount, left, next } = whenDone('lesson:closures', 'incident:slow-today');
    expect(doneCount).toBe(2);
    expect(left.map(({ id }) => id)).toEqual(['problem:connect-once']);
    expect(next?.id).toBe('problem:connect-once');
  });

  it('has no next page once everything is done', () => {
    const { doneCount, next } = whenDone(...path.pages);
    expect(doneCount).toBe(3);
    expect(next).toBeUndefined();
  });

  it('says how long it takes, and then how much is left', () => {
    const text = (...ids: ItemId[]) => howFar(whenDone(...ids)).replaceAll('\u00a0', ' ');
    expect(text()).toBe('3 pages · 36 min');
    expect(text('lesson:closures')).toBe('1 of 3 done · 30 min left');
    expect(text(...path.pages)).toBe('3 of 3 done');
  });

  it('refuses a page that doesn’t exist', () => {
    const broken: Path = { ...path, pages: ['lesson:no-such-lesson'] };
    expect(() => progressOn(broken, () => false)).toThrow(
      'The Path “Made up” lists lesson:no-such-lesson, which doesn’t exist',
    );
  });
});

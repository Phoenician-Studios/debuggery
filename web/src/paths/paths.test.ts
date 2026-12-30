import { describe, expect, it } from 'vitest';
import { findPage } from '../study-pages/studyPages.ts';
import { neededLessons } from '../test/neededLessons.ts';
import { paths } from './paths.ts';

const kindOf = (id: string) => id.split(':')[0] ?? '';

it('has a name and an address for each Path that no other one has', () => {
  expect(new Set(paths.map(({ id }) => id)).size).toBe(paths.length);
  expect(new Set(paths.map(({ name }) => name)).size).toBe(paths.length);
});

describe.each(paths)('the Path "$name"', ({ pages }) => {
  it('leads to pages that exist, each of them once', () => {
    expect(pages.filter((id) => !findPage(id))).toEqual([]);
    expect(pages.filter((id, index) => pages.indexOf(id) !== index)).toEqual([]);
  });

  it('is something to solve for at least a third', () => {
    const solving = pages.filter((id) => findPage(id)?.activity === 'practice');
    expect(solving.length / pages.length).toBeGreaterThanOrEqual(1 / 3);
  });

  it('ends in an incident, a code review or a lab', () => {
    expect(['incident', 'review', 'lab']).toContain(kindOf(pages.at(-1) ?? ''));
  });

  it('never puts a lesson right before the bug it explains', () => {
    const givenAway = pages.filter((id, index) => {
      const before = pages[index - 1];
      return kindOf(id) !== 'lesson' && before && neededLessons(id).includes(before);
    });
    expect(givenAway).toEqual([]);
  });

  it('puts every lesson after the ones it builds on', () => {
    const tooEarly = pages.filter(
      (id, index) =>
        kindOf(id) === 'lesson' &&
        neededLessons(id).some((needed) => pages.indexOf(needed) > index),
    );
    expect(tooEarly).toEqual([]);
  });
});

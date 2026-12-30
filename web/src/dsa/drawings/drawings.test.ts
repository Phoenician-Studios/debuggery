import { describe, expect, it } from 'vitest';
import { findTopic } from '../../catalog/topics.ts';
import type { Step } from '../../steps/scene.ts';
import { expectGoodWalkthrough } from '../../test/walkthroughs.ts';
import { searchFor } from './binarySearch.ts';
import { drawings } from './drawings.ts';
import { fewestStamps } from './dynamicProgramming.ts';
import { searchLevelByLevel } from './graphSearch.ts';
import { addToHeap } from './heap.ts';

const textsInRow = ({ scene }: Step, row: number) =>
  scene.boxes
    .filter((box) => box.row === row)
    .sort((a, b) => a.column - b.column)
    .map(({ text }) => text);
const lastOf = (steps: readonly Step[]) => {
  const last = steps.at(-1);
  if (!last) throw new Error('There are no steps');
  return last;
};

describe.each(Object.entries(drawings))('the drawing for %s', (topicId, drawing) => {
  it('belongs to a page and is easy to follow', () => {
    expect(findTopic(topicId)).toBeDefined();
    expectGoodWalkthrough(drawing);
  });
});

describe('searchFor', () => {
  it('halves what is left until it finds the number', () => {
    const { says, scene } = lastOf(searchFor(34));
    expect(says).toContain('after 3 looks');
    expect(scene.boxes.filter(({ look }) => look === 'faded')).toHaveLength(6);
  });

  it('finds the middle one at the first look', () => {
    expect(searchFor(21).map(({ says }) => says)).toEqual([
      expect.stringContaining('We want locker 21'),
      'The middle one is 21. That’s it, after 1 look.',
    ]);
  });
});

describe('addToHeap', () => {
  it('lets a small number climb to the top', () => {
    const end = lastOf(addToHeap([2, 4, 3, 9, 8, 7], 1));
    expect(textsInRow(end, 0)).toEqual(['1']);
    expect(textsInRow(end, 3)).toEqual(['1', '4', '2', '9', '8', '7', '3']);
  });

  it('stops below a number that is not larger', () => {
    const steps = addToHeap([1, 4], 3);
    expect(textsInRow(lastOf(steps), 3)).toEqual(['1', '4', '3']);
    expect(lastOf(steps).says).toContain('Everything is in order');
  });
});

describe('searchLevelByLevel', () => {
  it('gives every town its number of roads from A', () => {
    const { scene } = lastOf(searchLevelByLevel());
    expect(scene.tags?.map(({ at, text }) => `${at}${text}`)).toEqual([
      'A0',
      'B1',
      'C1',
      'D2',
      'E2',
      'F3',
    ]);
  });
});

describe('fewestStamps', () => {
  it('finds two stamps of 3 for 6, where the largest first would need three', () => {
    expect(fewestStamps()).toEqual([0, 1, 2, 1, 1, 2, 2]);
  });
});

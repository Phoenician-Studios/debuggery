import { describe, expect, it } from 'vitest';
import { frameOf } from '../../steps/layout.ts';
import type { Step } from '../../steps/scene.ts';
import { findTopic } from '../catalog.ts';
import { searchFor } from './binarySearch.ts';
import { drawings } from './drawings.ts';
import { fewestStamps } from './dynamicProgramming.ts';
import { searchInRings } from './graphSearch.ts';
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
  it('belongs to a page and has five to eight steps', () => {
    expect(findTopic(topicId)).toBeDefined();
    expect(drawing.steps.length).toBeGreaterThanOrEqual(5);
    expect(drawing.steps.length).toBeLessThanOrEqual(8);
  });

  it('only links and tags boxes that are there', () => {
    for (const { scene } of drawing.steps) {
      const ids = scene.boxes.map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
      const { links = [], tags = [] } = scene;
      const named = [...links.flatMap(({ from, to }) => [from, to]), ...tags.map(({ at }) => at)];
      expect(named.filter((id) => !ids.includes(id))).toEqual([]);
    }
  });

  it('fits on a phone', () => {
    expect(frameOf(drawing).width).toBeLessThanOrEqual(390);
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

describe('searchInRings', () => {
  it('gives every town its number of roads from A', () => {
    const { scene } = lastOf(searchInRings());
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

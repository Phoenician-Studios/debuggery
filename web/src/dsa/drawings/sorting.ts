import type { Look, Scene, Walkthrough } from '../../steps/scene.ts';
import { emptySlots } from './row.ts';

const halfGap = 0.6;
const resultRow = 1;
const resultSlots = emptySlots('result', 4, resultRow).map((slot) => ({
  ...slot,
  column: slot.column + halfGap / 2,
}));

interface Moment {
  left: readonly (number | null)[];
  right: readonly (number | null)[];
  merged?: readonly number[];
  looks?: Readonly<Record<number, Look>>;
  isSplit?: boolean;
}

/** The two halves on top, with gaps where a number has left, and the merged row below. */
function sceneAt({ left, right, merged = [], looks = {}, isSplit = true }: Moment): Scene {
  const shift = (column: number) => (isSplit ? (column < 2 ? 0 : halfGap) : halfGap / 2);
  const box = (item: number, column: number, row: number) => ({
    id: `${item}`,
    text: `${item}`,
    column,
    row,
    look: looks[item] ?? ('plain' as const),
  });
  return {
    boxes: [
      ...resultSlots,
      ...[...left, ...right].flatMap((item, column) =>
        item === null ? [] : [box(item, column + shift(column), 0)],
      ),
      ...merged.map((item, column) => box(item, column + halfGap / 2, resultRow)),
    ],
  };
}

export const sorting: Walkthrough = {
  title: 'Merge sort with four numbers',
  steps: [
    {
      says: 'We want these four numbers in order. The empty row is where the answer goes.',
      scene: sceneAt({ left: [9, 4], right: [7, 2], isSplit: false }),
    },
    {
      says: 'Split them into two halves, because short lists are easier.',
      scene: sceneAt({ left: [9, 4], right: [7, 2] }),
    },
    {
      says: 'Sort each half. With two numbers, that’s one comparison each.',
      scene: sceneAt({
        left: [4, 9],
        right: [2, 7],
        looks: { 4: 'changed', 9: 'changed', 2: 'changed', 7: 'changed' },
      }),
    },
    {
      says: 'The smallest number has to be at the front of a half. Compare the fronts, 4 and 2.',
      scene: sceneAt({ left: [4, 9], right: [2, 7], looks: { 4: 'current', 2: 'current' } }),
    },
    {
      says: '2 is smaller, so it moves down. Now 4 and 7 are in front.',
      scene: sceneAt({
        left: [4, 9],
        right: [null, 7],
        merged: [2],
        looks: { 2: 'changed', 4: 'current', 7: 'current' },
      }),
    },
    {
      says: '4 is smaller. That leaves 9 and 7 to compare.',
      scene: sceneAt({
        left: [null, 9],
        right: [null, 7],
        merged: [2, 4],
        looks: { 4: 'changed', 9: 'current', 7: 'current' },
      }),
    },
    {
      says: '7 is smaller, and its half is now empty.',
      scene: sceneAt({
        left: [null, 9],
        right: [null, null],
        merged: [2, 4, 7],
        looks: { 7: 'changed' },
      }),
    },
    {
      says: '9 has nothing left to be compared with, so it just moves down. All four are in order.',
      scene: sceneAt({
        left: [null, null],
        right: [null, null],
        merged: [2, 4, 7, 9],
        looks: { 9: 'changed' },
      }),
    },
  ],
};

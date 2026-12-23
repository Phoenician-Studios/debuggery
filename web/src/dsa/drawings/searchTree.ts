import type { Look, Scene, Walkthrough } from '../../steps/scene.ts';

interface Place {
  value: number;
  column: number;
  row: number;
  parent?: number;
}

/** Columns follow the sorted order, so smaller values are always further to the left. */
const tree: readonly Place[] = [
  { value: 50, column: 4, row: 0 },
  { value: 30, column: 1, row: 1, parent: 50 },
  { value: 70, column: 6, row: 1, parent: 50 },
  { value: 20, column: 0, row: 2, parent: 30 },
  { value: 40, column: 2, row: 2, parent: 30 },
  { value: 60, column: 5, row: 2, parent: 70 },
];
const added: Place = { value: 45, column: 3, row: 3, parent: 40 };

function sceneOf(
  places: readonly Place[],
  current: number | null,
  faded: readonly number[],
): Scene {
  const lookOf = (value: number): Look => {
    if (value === added.value) return 'changed';
    if (value === current) return 'current';
    return faded.includes(value) ? 'faded' : 'plain';
  };
  return {
    boxes: places.map(({ value, column, row }) => ({
      id: `${value}`,
      text: `${value}`,
      column,
      row,
      look: lookOf(value),
    })),
    links: places.flatMap(({ value, parent }) =>
      parent === undefined ? [] : [{ from: `${parent}`, to: `${value}` }],
    ),
  };
}

export const searchTree: Walkthrough = {
  title: 'Find a place for 45',
  steps: [
    {
      says: 'For every number in this tree, smaller ones are on its left and larger ones on its right. We want to add 45.',
      scene: sceneOf(tree, null, []),
    },
    {
      says: 'Start at the top. 45 is smaller than 50, so it belongs somewhere on the left.',
      scene: sceneOf(tree, 50, []),
    },
    {
      says: 'That rules out everything on the right. 45 is larger than 30, so go right.',
      scene: sceneOf(tree, 30, [60, 70]),
    },
    {
      says: '20 is out too. 45 is larger than 40, so go right again. There’s nothing there.',
      scene: sceneOf(tree, 40, [20, 60, 70]),
    },
    {
      says: 'The empty place is where 45 goes. Nothing else had to move.',
      scene: sceneOf([...tree, added], null, []),
    },
  ],
};

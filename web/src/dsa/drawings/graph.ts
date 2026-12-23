import type { Box, Look, Scene, Walkthrough } from '../../steps/scene.ts';
import { drawNetwork, type Place, type Road } from './network.ts';

const towns: readonly Place[] = [
  { id: 'A', column: 0, row: 0 },
  { id: 'B', column: 1.7, row: 0 },
  { id: 'C', column: 0.85, row: 1 },
  { id: 'D', column: 0.85, row: 2 },
];
const roads: readonly Road[] = [
  { from: 'A', to: 'B' },
  { from: 'A', to: 'C' },
  { from: 'B', to: 'C' },
  { from: 'C', to: 'D' },
];
const listColumn = 3.1;

/** Each town's list of neighbours, as a row that starts with the town itself. */
function drawLists(
  entries: readonly [string, string][],
  looks: Readonly<Record<string, Look>>,
): Box[] {
  return towns.flatMap(({ id: town }, row) => {
    const neighbours = entries.filter(([owner]) => owner === town).map(([, other]) => other);
    return [
      {
        id: `list ${town}`,
        text: `${town}:`,
        column: listColumn,
        row,
        look: looks[`list ${town}`] ?? 'empty',
      },
      ...neighbours.map((other, position) => ({
        id: `${town} to ${other}`,
        text: other,
        column: listColumn + 1 + position,
        row,
        look: looks[`${town} to ${other}`] ?? 'plain',
      })),
    ];
  });
}

const bothSides = roads.flatMap(({ from, to }): [string, string][] => [
  [from, to],
  [to, from],
]);

function sceneOf(
  drawnRoads: readonly Road[],
  entries: readonly [string, string][],
  looks: Readonly<Record<string, Look>> = {},
): Scene {
  const network = drawNetwork({ places: towns, roads: drawnRoads }, { looks });
  return { ...network, boxes: [...network.boxes, ...drawLists(entries, looks)] };
}

export const graph: Walkthrough = {
  title: 'Store a map as lists',
  steps: [
    {
      says: 'Four towns with no roads yet. On the right, each town has a list for its neighbours.',
      scene: sceneOf([], []),
    },
    {
      says: 'Build a road between A and B. B goes into A’s list.',
      scene: sceneOf(roads.slice(0, 1), bothSides.slice(0, 1), { 'A to B': 'changed' }),
    },
    {
      says: 'You can drive back as well, so A goes into B’s list. This second half is easy to forget.',
      scene: sceneOf(roads.slice(0, 1), bothSides.slice(0, 2), { 'B to A': 'changed' }),
    },
    {
      says: 'Add the other three roads the same way, each on both sides.',
      scene: sceneOf(roads, bothSides),
    },
    {
      says: 'Where can you go from C? Its list has the answer, and we don’t look at the others.',
      scene: sceneOf(roads, bothSides, {
        C: 'current',
        'C to A': 'changed',
        'C to B': 'changed',
        'C to D': 'changed',
      }),
    },
    {
      says: 'Is there a road from B to D? D isn’t in B’s list, so there’s none. You’d have to go through C.',
      scene: sceneOf(roads, bothSides, {
        B: 'current',
        D: 'current',
        'B to A': 'current',
        'B to C': 'current',
      }),
    },
  ],
};

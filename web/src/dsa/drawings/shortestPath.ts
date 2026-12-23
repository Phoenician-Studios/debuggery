import type { Look, Scene, Walkthrough } from '../../steps/scene.ts';
import { drawNetwork, type Network } from './network.ts';

const towns: Network = {
  places: [
    { id: 'A', column: 0, row: 0 },
    { id: 'B', column: 2.6, row: 0 },
    { id: 'C', column: 1.3, row: 1.3 },
    { id: 'D', column: 5.2, row: 0 },
  ],
  roads: [
    { from: 'A', to: 'B', text: '5' },
    { from: 'A', to: 'C', text: '1' },
    { from: 'C', to: 'B', text: '2' },
    { from: 'B', to: 'D', text: '1' },
    { from: 'C', to: 'D', text: '6' },
  ],
};

interface Moment {
  /** The shortest way known so far to each town, in kilometres. */
  best: Readonly<Record<string, number>>;
  looks?: Readonly<Record<string, Look>>;
  route?: readonly string[];
}

const sceneAt = ({ best, looks = {}, route = [] }: Moment): Scene =>
  drawNetwork(towns, {
    looks,
    route,
    tags: towns.places.map(({ id }) => ({ id, text: `${best[id] ?? '∞'}`, at: id })),
  });

export const shortestPath: Walkthrough = {
  title: 'Dijkstra finds the shortest way to D',
  steps: [
    {
      says: 'Each road has a length in kilometres. Below each town is the shortest way from A that we know. Nothing is known yet, so the others start at infinity.',
      scene: sceneAt({ best: { A: 0 } }),
    },
    {
      says: 'From A we can drive to B in 5 and to C in 1. Write both down.',
      scene: sceneAt({
        best: { A: 0, B: 5, C: 1 },
        looks: { A: 'current', B: 'changed', C: 'changed' },
        route: ['A B', 'A C'],
      }),
    },
    {
      says: 'C is the nearest town we haven’t looked at. Its 1 is final, because any other way there starts with a longer road.',
      scene: sceneAt({ best: { A: 0, B: 5, C: 1 }, looks: { C: 'current' }, route: ['A C'] }),
    },
    {
      says: 'Through C, B is only 1 + 2 = 3 away. That beats 5, so replace it. D gets 1 + 6 = 7.',
      scene: sceneAt({
        best: { A: 0, B: 3, C: 1, D: 7 },
        looks: { C: 'current', B: 'changed', D: 'changed' },
        route: ['C B', 'C D'],
      }),
    },
    {
      says: 'B is the nearest one now. From there D is 1 more, so 4 in all. That beats 7.',
      scene: sceneAt({
        best: { A: 0, B: 3, C: 1, D: 4 },
        looks: { B: 'current', D: 'changed' },
        route: ['B D'],
      }),
    },
    {
      says: 'Only D is left, so 4 is final. The shortest way goes A, C, B, D. It has the most roads, and it still wins.',
      scene: sceneAt({
        best: { A: 0, B: 3, C: 1, D: 4 },
        looks: { D: 'changed' },
        route: ['A C', 'C B', 'B D'],
      }),
    },
  ],
};

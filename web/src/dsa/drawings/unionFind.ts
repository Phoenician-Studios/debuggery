import type { Look, Scene, Walkthrough } from '../../steps/scene.ts';
import { drawNetwork, type Place } from './network.ts';

const computers = ['A', 'B', 'C', 'D'];

/** Where everyone is drawn while each points at the one named here. Leaders point at nobody. */
function sceneOf(
  leaders: Readonly<Record<string, string>>,
  spots: Readonly<Record<string, readonly [column: number, row: number]>>,
  looks: Readonly<Record<string, Look>> = {},
): Scene {
  const places = computers.map((id): Place => {
    const [column, row] = spots[id] ?? [0, 0];
    return { id, column, row };
  });
  const roads = Object.entries(leaders).map(([from, to]) => ({ from, to, arrow: true }));
  return drawNetwork({ places, roads }, { looks });
}

const apart = { A: [0, 0], B: [1.5, 0], C: [3, 0], D: [4.5, 0] } as const;
const onePair = { ...apart, B: [0, 1] } as const;
const twoPairs = { ...onePair, D: [3, 1] } as const;
const joined = { A: [1.5, 0], B: [0.75, 1], C: [2.25, 1], D: [2.25, 2] } as const;
const shortened = { ...joined, D: [3.75, 1] } as const;

export const unionFind: Walkthrough = {
  title: 'Join groups of computers',
  steps: [
    {
      says: 'Four computers with no cables. Each one is a group of its own, and leads it.',
      scene: sceneOf({}, apart),
    },
    {
      says: 'Connect A and B. Now B points at A, and A leads them both.',
      scene: sceneOf({ B: 'A' }, onePair, { B: 'changed' }),
    },
    {
      says: 'Connect C and D in the same way.',
      scene: sceneOf({ B: 'A', D: 'C' }, twoPairs, { D: 'changed' }),
    },
    {
      says: 'Next is a cable between B and D. First, follow the arrows to find who leads each: A and C.',
      scene: sceneOf({ B: 'A', D: 'C' }, twoPairs, {
        A: 'current',
        C: 'current',
      }),
    },
    {
      says: 'Only the leaders get joined. C points at A, and D comes along without a change.',
      scene: sceneOf({ B: 'A', C: 'A', D: 'C' }, joined, { C: 'changed' }),
    },
    {
      says: 'Are B and D in the same group? Follow the arrows from both. They end at A, so yes.',
      scene: sceneOf({ B: 'A', C: 'A', D: 'C' }, joined, {
        A: 'changed',
        B: 'current',
        D: 'current',
      }),
    },
    {
      says: 'D had to take two steps. Point it straight at A, and next time it takes one.',
      scene: sceneOf({ B: 'A', C: 'A', D: 'A' }, shortened, { D: 'changed' }),
    },
  ],
};

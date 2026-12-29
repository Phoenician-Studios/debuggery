import type { Link, Look, Scene, Walkthrough } from '../../steps/scene.ts';

const places = {
  Ana: { column: 0, row: 0.5 },
  Ben: { column: 5, row: 0.5 },
  'Seat 1': { column: 2.5, row: 0 },
  'Seat 2': { column: 2.5, row: 1 },
};
type Name = keyof typeof places;
type Person = 'Ana' | 'Ben';
type Seat = 'Seat 1' | 'Seat 2';

const has = (from: Person, to: Seat): Link => ({ from, to, text: 'has' });
const waits = (from: Person, to: Seat): Link => ({
  from,
  to,
  text: 'waits',
  look: 'current',
  arrow: true,
});

function sceneOf(links: readonly Link[], looks: Partial<Record<Name, Look>> = {}): Scene {
  return {
    boxes: (Object.keys(places) as Name[]).map((id) => ({
      id,
      text: id,
      ...places[id],
      span: 1.4,
      look: looks[id] ?? 'plain',
    })),
    links,
  };
}

export const deadlock: Walkthrough = {
  title: 'Two people change the same two seats',
  steps: [
    {
      says: 'Ana and Ben each want to change both seats. Whoever changes a seat keeps it locked until their transaction ends.',
      scene: sceneOf([]),
    },
    {
      says: 'Ana starts with seat 1 and has it now.',
      scene: sceneOf([has('Ana', 'Seat 1')], { 'Seat 1': 'changed' }),
    },
    {
      says: 'Ben starts with seat 2. That’s fine too, since nobody else has it.',
      scene: sceneOf([has('Ana', 'Seat 1'), has('Ben', 'Seat 2')], { 'Seat 2': 'changed' }),
    },
    {
      says: 'Next, Ben wants seat 1. Ana has it, so Ben waits for Ana to finish.',
      scene: sceneOf([has('Ana', 'Seat 1'), has('Ben', 'Seat 2'), waits('Ben', 'Seat 1')], {
        Ben: 'current',
      }),
    },
    {
      says: 'Ana wants seat 2. Ben has it, so Ana waits for Ben. Now neither can finish, and that’s a deadlock.',
      scene: sceneOf(
        [
          has('Ana', 'Seat 1'),
          has('Ben', 'Seat 2'),
          waits('Ben', 'Seat 1'),
          waits('Ana', 'Seat 2'),
        ],
        { Ana: 'current', Ben: 'current' },
      ),
    },
    {
      says: 'The database notices that the two wait for each other and ends one of the two transactions. Here it’s Ben’s, and its changes are undone.',
      scene: sceneOf([has('Ana', 'Seat 1'), waits('Ana', 'Seat 2')], {
        Ana: 'current',
        Ben: 'faded',
      }),
    },
    {
      says: 'Seat 2 is free, so Ana gets it and can finish. Ben has to start again.',
      scene: sceneOf([has('Ana', 'Seat 1'), has('Ana', 'Seat 2')], {
        'Seat 2': 'changed',
        Ben: 'faded',
      }),
    },
  ],
};

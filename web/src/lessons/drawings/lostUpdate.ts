import type { Box, Link, Scene, Walkthrough } from '../../steps/scene.ts';

const side = { Ana: 0, Ben: 4.4 };
type Person = keyof typeof side;
const middle = 2.2;

interface Moment {
  jars: number;
  /** The number each person is working with, once they've read it. */
  copies?: Partial<Record<Person, number>>;
  changed?: 'shelf' | Person;
  move?: { from: Person | 'shelf'; to: Person | 'shelf' };
}

function drawPerson(name: Person, { copies = {}, changed }: Moment): Box[] {
  const copy = copies[name];
  return [
    { id: `${name}’s name`, text: name, column: side[name], row: 0, span: 1.4, look: 'empty' },
    {
      id: name,
      text: copy === undefined ? '' : `${copy}`,
      column: side[name],
      row: 1,
      span: 1.4,
      look: copy === undefined ? 'empty' : changed === name ? 'changed' : 'plain',
    },
  ];
}

function sceneAt(moment: Moment): Scene {
  const { jars, changed, move } = moment;
  const links: Link[] = move ? [{ ...move, look: 'current', arrow: true }] : [];
  return {
    boxes: [
      ...drawPerson('Ana', moment),
      {
        id: 'shelf',
        text: `${jars}`,
        column: middle,
        row: 1,
        span: 1.4,
        look: changed === 'shelf' ? 'changed' : 'plain',
      },
      ...drawPerson('Ben', moment),
    ],
    links,
    tags: [{ id: 'shelf', text: 'on the shelf', at: 'shelf' }],
  };
}

export const lostUpdate: Walkthrough = {
  title: 'Two people take honey from the same shelf',
  steps: [
    {
      says: 'The database says there are 10 jars of honey. Ana wants to take one and Ben wants three.',
      scene: sceneAt({ jars: 10 }),
    },
    {
      says: 'Ana reads the number, and now has a copy of it.',
      scene: sceneAt({
        jars: 10,
        copies: { Ana: 10 },
        changed: 'Ana',
        move: { from: 'shelf', to: 'Ana' },
      }),
    },
    {
      says: 'Ben reads it too, before Ana has saved anything. So Ben also gets 10.',
      scene: sceneAt({
        jars: 10,
        copies: { Ana: 10, Ben: 10 },
        changed: 'Ben',
        move: { from: 'shelf', to: 'Ben' },
      }),
    },
    {
      says: 'Ana takes one jar and calculates 9. Only Ana’s copy has changed so far.',
      scene: sceneAt({ jars: 10, copies: { Ana: 9, Ben: 10 }, changed: 'Ana' }),
    },
    {
      says: 'Ana saves 9. For now, everything is right.',
      scene: sceneAt({
        jars: 9,
        copies: { Ana: 9, Ben: 10 },
        changed: 'shelf',
        move: { from: 'Ana', to: 'shelf' },
      }),
    },
    {
      says: 'Ben still works with the old 10. Taking three jars away makes 7.',
      scene: sceneAt({ jars: 9, copies: { Ana: 9, Ben: 7 }, changed: 'Ben' }),
    },
    {
      says: 'Ben saves 7 over Ana’s 9. Four jars are gone, so it should say 6, and nobody got an error.',
      scene: sceneAt({
        jars: 7,
        copies: { Ana: 9, Ben: 7 },
        changed: 'shelf',
        move: { from: 'Ben', to: 'shelf' },
      }),
    },
  ],
};

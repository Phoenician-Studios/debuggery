import type { Look, Scene, Walkthrough } from '../../steps/scene.ts';
import { emptySlots } from './row.ts';

const brackets = ['(', '[', ']', ')'];
const stackRow = 1;

/** Brackets that have been read are faded. */
function lookOf(column: number, reading: number): Look {
  if (column === reading) return 'current';
  return column < reading ? 'faded' : 'plain';
}

/** The row of brackets with one of them being read, and the stack below it. */
function sceneAt(reading: number, stack: readonly string[], topLook: Look = 'plain'): Scene {
  const top = stack.length - 1;
  return {
    boxes: [
      ...brackets.map((text, column) => ({
        id: `bracket ${column}`,
        text,
        column,
        row: 0,
        look: lookOf(column, reading),
      })),
      ...emptySlots('stack', 2, stackRow),
      ...stack.map((text, column) => ({
        id: `open ${column}`,
        text,
        column,
        row: stackRow,
        look: column === top ? topLook : ('plain' as const),
      })),
    ],
    tags: top < 0 ? [] : [{ id: 'top', text: 'top', at: `open ${top}` }],
  };
}

export const stack: Walkthrough = {
  title: 'Match brackets with a stack',
  steps: [
    {
      says: 'Does every bracket in the first row have its partner? We read them from left to right and keep the open ones on a stack.',
      scene: sceneAt(-1, []),
    },
    {
      says: 'The first one opens, so push it on the stack.',
      scene: sceneAt(0, ['('], 'changed'),
    },
    {
      says: 'The second one opens too. Push it, and it’s the new top.',
      scene: sceneAt(1, ['(', '['], 'changed'),
    },
    {
      says: 'This one closes, so it has to fit the bracket on top. It does.',
      scene: sceneAt(2, ['(', '['], 'current'),
    },
    {
      says: 'That pair is done. Pop the top, and the one below is the top again.',
      scene: sceneAt(2, ['(']),
    },
    {
      says: 'The last one closes, and it fits the top as well.',
      scene: sceneAt(3, ['('], 'current'),
    },
    {
      says: 'Pop it. Nothing is left on the stack or in the row, so every bracket has its partner.',
      scene: sceneAt(brackets.length, []),
    },
  ],
};

import type { Scene, Walkthrough } from '../../steps/scene.ts';
import { emptySlots } from './row.ts';

const slotGap = 1.3;
const slots = emptySlots('slot', 4).map((slot) => ({ ...slot, column: slot.column * slotGap }));

interface Moment {
  /** Who is in each slot, or nobody. */
  people: readonly (string | null)[];
  front: number;
  next: number;
  joined?: string;
}

const sceneAt = ({ people, front, next, joined }: Moment): Scene => ({
  boxes: [
    ...slots,
    ...people.flatMap((name, slot) =>
      name === null
        ? []
        : [
            {
              id: name,
              text: name,
              column: slot * slotGap,
              row: 0,
              look: name === joined ? ('changed' as const) : ('plain' as const),
            },
          ],
    ),
  ],
  tags: [
    { id: 'front', text: 'front', at: `slot-${front}` },
    { id: 'next', text: 'next', at: `slot-${next}` },
  ],
});

export const queue: Walkthrough = {
  title: 'A queue that wraps around',
  steps: [
    {
      says: 'Three people wait in an array with four slots. Front is who goes first, and next is where a new person joins.',
      scene: sceneAt({ people: ['Ana', 'Bo', 'Cy', null], front: 0, next: 3 }),
    },
    {
      says: 'Ana was first, so Ana leaves. Front moves on to Bo, and nobody has to change slots.',
      scene: sceneAt({ people: [null, 'Bo', 'Cy', null], front: 1, next: 3 }),
    },
    {
      says: 'Di joins at next, in the last slot.',
      scene: sceneAt({ people: [null, 'Bo', 'Cy', 'Di'], front: 1, next: 3, joined: 'Di' }),
    },
    {
      says: 'There’s no slot after the last one. Next goes back to the start, where Ana left a free slot.',
      scene: sceneAt({ people: [null, 'Bo', 'Cy', 'Di'], front: 1, next: 0 }),
    },
    {
      says: 'Eli joins there. The order is still Bo, Cy, Di, Eli, because we start reading at front.',
      scene: sceneAt({ people: ['Eli', 'Bo', 'Cy', 'Di'], front: 1, next: 0, joined: 'Eli' }),
    },
    {
      says: 'Next moves on and meets front, so the queue is full. One more person would need a larger array.',
      scene: sceneAt({ people: ['Eli', 'Bo', 'Cy', 'Di'], front: 1, next: 1 }),
    },
  ],
};

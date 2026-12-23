import type { Look, Scene, Walkthrough } from '../../steps/scene.ts';
import { emptySlots } from './row.ts';

const prices = [2, 4, 5];
const target = 7;
const chosenRow = 1;
const priceGap = 1.3;

/** The prices on top, and a copy of each chosen one below. */
function sceneAt(chosen: readonly number[], looks: Readonly<Record<number, Look>> = {}): Scene {
  const total = chosen.reduce((sum, price) => sum + price, 0);
  return {
    boxes: [
      ...prices.map((price, index) => ({
        id: `price ${price}`,
        text: `${price}`,
        column: index * priceGap,
        row: 0,
        look: chosen.includes(price) ? ('current' as const) : ('plain' as const),
      })),
      ...emptySlots('chosen', 3, chosenRow).map((slot) => ({
        ...slot,
        column: slot.column * priceGap,
      })),
      ...chosen.map((price, index) => ({
        id: `chosen ${price}`,
        text: `${price}`,
        column: index * priceGap,
        row: chosenRow,
        look: looks[price] ?? ('plain' as const),
      })),
      {
        id: 'total',
        text: `= ${total}`,
        column: 3 * priceGap + 0.1,
        row: chosenRow,
        look: total === target ? ('changed' as const) : ('empty' as const),
      },
    ],
  };
}

export const backtracking: Walkthrough = {
  title: `Which prices add up to ${target}?`,
  steps: [
    {
      says: 'Three prices on top, and room below for the ones we choose. Some of them should add up to exactly 7.',
      scene: sceneAt([]),
    },
    { says: 'Try the first one, 2.', scene: sceneAt([2], { 2: 'changed' }) },
    {
      says: 'Add the next one, 4. That’s 6, so there’s still room.',
      scene: sceneAt([2, 4], { 4: 'changed' }),
    },
    {
      says: 'Add 5 and it’s 11. Too much, so this can’t be right.',
      scene: sceneAt([2, 4, 5], { 5: 'changed' }),
    },
    {
      says: 'Take the 5 back. There’s nothing else to try after 4.',
      scene: sceneAt([2, 4]),
    },
    { says: 'So take the 4 back as well. The 2 can stay.', scene: sceneAt([2]) },
    {
      says: 'Add 5 this time. That’s exactly 7.',
      scene: sceneAt([2, 5], { 5: 'changed' }),
    },
    {
      says: 'Want every answer? Take these back too and start from 4, then from 5. Neither gets to 7, so 2 and 5 is the only one.',
      scene: sceneAt([]),
    },
  ],
};

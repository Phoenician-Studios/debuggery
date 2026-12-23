import type { Look, Scene, Walkthrough } from '../../steps/scene.ts';

const stamps = [1, 3, 4];
const largest = 6;

/** The fewest stamps for every amount up to the largest, worked out from the small ones up. */
export function fewestStamps(): number[] {
  const fewest = [0];
  for (let amount = 1; amount <= largest; amount += 1) {
    const rests = stamps.filter((stamp) => stamp <= amount).map((stamp) => amount - stamp);
    fewest.push(1 + Math.min(...rests.map((rest) => fewest[rest] ?? Infinity)));
  }
  return fewest;
}

const fewest = fewestStamps();

/** The amounts on top, and the answers known so far below them. */
function sceneAt(known: number, looks: Readonly<Record<number, Look>> = {}): Scene {
  return {
    boxes: fewest.flatMap((count, amount) => [
      {
        id: `amount ${amount}`,
        text: `${amount}`,
        column: amount,
        row: 0,
        look: looks[amount] === 'changed' ? ('current' as const) : ('plain' as const),
      },
      {
        id: `answer ${amount}`,
        text: amount <= known ? `${count}` : '',
        column: amount,
        row: 1,
        look: amount <= known ? (looks[amount] ?? 'plain') : 'empty',
      },
    ]),
  };
}

export const dynamicProgramming: Walkthrough = {
  title: 'The fewest stamps that make 6',
  steps: [
    {
      says: 'You have stamps worth 1, 3 and 4. The top row is an amount, and below it goes the fewest stamps that make it. For 0 you need none.',
      scene: sceneAt(0),
    },
    {
      says: 'To make 1, the last stamp is a 1 and the rest is 0. That’s one stamp.',
      scene: sceneAt(1, { 0: 'current', 1: 'changed' }),
    },
    {
      says: 'To make 2, the last stamp can only be a 1. That leaves 1, which takes one stamp, so it’s two.',
      scene: sceneAt(2, { 1: 'current', 2: 'changed' }),
    },
    {
      says: 'For 3 there’s a choice. A last stamp of 1 leaves 2, and a 3 leaves 0. Leaving 0 is better, so it’s one.',
      scene: sceneAt(3, { 0: 'current', 2: 'current', 3: 'changed' }),
    },
    {
      says: '4 works the same way. One stamp of 4 is enough.',
      scene: sceneAt(4, { 0: 'current', 1: 'current', 3: 'current', 4: 'changed' }),
    },
    {
      says: 'For 5, the last stamp leaves 4, 2 or 1. The best of those takes one stamp, so 5 takes two.',
      scene: sceneAt(5, { 1: 'current', 2: 'current', 4: 'current', 5: 'changed' }),
    },
    {
      says: 'For 6, it leaves 5, 3 or 2. The 3 takes only one stamp, so 6 takes two.',
      scene: sceneAt(6, { 2: 'current', 3: 'current', 5: 'current', 6: 'changed' }),
    },
    {
      says: 'The answer is two stamps of 3. Taking the largest first would have given 4, 1 and 1.',
      scene: sceneAt(6, { 6: 'changed' }),
    },
  ],
};

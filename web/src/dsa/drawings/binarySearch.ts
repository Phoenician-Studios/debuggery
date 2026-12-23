import type { Look, Step, Walkthrough } from '../../steps/scene.ts';
import { itemsInRow } from './row.ts';

const lockers = [3, 8, 15, 21, 34, 42, 57];

/** Looks for a locker the way the page's first build does, one idea at a time. */
export function searchFor(wanted: number): Step[] {
  const steps: Step[] = [];
  let low = 0;
  let high = lockers.length - 1;

  const show = (says: string, middle?: number, look: Look = 'current') => {
    const lookOf = (index: number): Look => {
      if (index === middle) return look;
      return index < low || index > high ? 'faded' : 'plain';
    };
    const tag = (id: string, index: number) => ({ id, text: id, at: `${lockers[index]}` });
    steps.push({
      says,
      scene: {
        boxes: itemsInRow(lockers, lookOf),
        tags: [
          tag('low', low),
          ...(middle === undefined ? [] : [tag('middle', middle)]),
          tag('high', high),
        ],
      },
    });
  };

  show(`We want locker ${wanted}. The numbers are sorted, and it could be any of the seven.`);
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    const found = lockers[middle] ?? NaN;
    if (found === wanted) {
      show(`The middle one is ${found}. That’s it, after ${countLooks(steps)}.`, middle, 'changed');
      return steps;
    }
    const isTooSmall = found < wanted;
    show(
      `Look at the middle one. ${found} is too ${isTooSmall ? 'small' : 'large'}, so ${wanted} can only be to the ${isTooSmall ? 'right' : 'left'}.`,
      middle,
    );
    if (isTooSmall) low = middle + 1;
    else high = middle - 1;
    show(
      isTooSmall
        ? `Move low past ${found}. Everything before it is out.`
        : `Move high to just before ${found}. Everything after it is out.`,
    );
  }
  return steps;
}

/** There were two steps for each look before this one, and one at the start. */
const countLooks = (before: readonly Step[]) => {
  const looks = (before.length + 1) / 2;
  return `${looks} look${looks === 1 ? '' : 's'}`;
};

export const binarySearch: Walkthrough = {
  title: 'Find locker 34',
  steps: searchFor(34),
};

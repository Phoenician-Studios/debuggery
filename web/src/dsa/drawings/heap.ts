import type { Box, Look, Step, Walkthrough } from '../../steps/scene.ts';

const treePlaces = [
  { column: 3, row: 0 },
  { column: 1, row: 1 },
  { column: 5, row: 1 },
  { column: 0, row: 2 },
  { column: 2, row: 2 },
  { column: 4, row: 2 },
  { column: 6, row: 2 },
];
const listRow = 3;

const parentOf = (index: number) => Math.floor((index - 1) / 2);

/** Adds a number to a heap of up to six, one idea at a time. */
export function addToHeap(start: readonly number[], added: number): Step[] {
  const steps: Step[] = [];
  const items = [...start];

  const show = (says: string, looks: Partial<Record<number, Look>> = {}) => {
    const boxes = items.flatMap((item, index): Box[] => {
      const place = treePlaces[index];
      const box = { text: `${item}`, look: looks[item] ?? 'plain' };
      return place
        ? [
            { ...box, ...place, id: `tree ${item}` },
            { ...box, column: index, row: listRow, id: `list ${item}` },
          ]
        : [];
    });
    const links = items.slice(1).map((item, index) => ({
      from: `tree ${items[parentOf(index + 1)]}`,
      to: `tree ${item}`,
    }));
    steps.push({ says, scene: { boxes, links } });
  };

  show(
    'In this heap, no number is larger than the ones below it, so the smallest is on top. The row at the bottom is how it’s stored: the tree, read line by line.',
  );
  items.push(added);
  show(`Add ${added} at the end, in the first free place.`, { [added]: 'changed' });

  let index = items.length - 1;
  while (index > 0) {
    const parent = parentOf(index);
    const above = items[parent] ?? added;
    if (above <= added) {
      show(`${above} is above it, and that’s not larger than ${added}. Everything is in order.`, {
        [added]: 'changed',
        [above]: 'current',
      });
      return steps;
    }
    show(
      `Compare it with the one above. ${above} is larger than ${added}, so they’re the wrong way around.`,
      {
        [added]: 'changed',
        [above]: 'current',
      },
    );
    items[parent] = added;
    items[index] = above;
    index = parent;
    show(
      index === 0
        ? `Swap them. ${added} is at the top, so it’s done. It only met the numbers on its way up.`
        : 'Swap them.',
      { [added]: 'changed' },
    );
  }
  return steps;
}

export const heap: Walkthrough = {
  title: 'Add 1 to a heap',
  steps: addToHeap([2, 4, 3, 9, 8, 7], 1),
};

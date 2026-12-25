import type { Box, Look, Step, Walkthrough } from '../../steps/scene.ts';
import { emptySlots } from './row.ts';

const oldRow = 0;
const newRow = 1;

const city = (text: string, column: number, row: number, look: Look = 'plain'): Box => ({
  id: text,
  text,
  column,
  row,
  look,
});

const oldBlock = emptySlots('old', 2, oldRow);
const newBlock = emptySlots('new', 4, newRow);

const steps: readonly Step[] = [
  {
    says: 'This array has room for two cities, and both slots are taken. Now we want to add Lima.',
    scene: { boxes: [...oldBlock, city('Rome', 0, oldRow), city('Oslo', 1, oldRow)] },
  },
  {
    says: 'There’s no free slot, so ask for a new block that’s twice as large.',
    scene: {
      boxes: [...oldBlock, ...newBlock, city('Rome', 0, oldRow), city('Oslo', 1, oldRow)],
    },
  },
  {
    says: 'Move the first city over.',
    scene: {
      boxes: [
        ...oldBlock,
        ...newBlock,
        city('Rome', 0, newRow, 'changed'),
        city('Oslo', 1, oldRow),
      ],
    },
  },
  {
    says: 'Then the second. With a million cities, this is a million moves.',
    scene: {
      boxes: [
        ...oldBlock,
        ...newBlock,
        city('Rome', 0, newRow),
        city('Oslo', 1, newRow, 'changed'),
      ],
    },
  },
  {
    says: 'Both cities have moved, so the old block isn’t needed any more.',
    scene: { boxes: [...newBlock, city('Rome', 0, newRow), city('Oslo', 1, newRow)] },
  },
  {
    says: 'Now there’s room. Lima goes into the first free slot.',
    scene: {
      boxes: [
        ...newBlock,
        city('Rome', 0, newRow),
        city('Oslo', 1, newRow),
        city('Lima', 2, newRow, 'changed'),
      ],
    },
  },
  {
    says: 'There’s still room for Cairo, so nothing has to move. Most adds are like this one.',
    scene: {
      boxes: [
        ...newBlock,
        city('Rome', 0, newRow),
        city('Oslo', 1, newRow),
        city('Lima', 2, newRow),
        city('Cairo', 3, newRow, 'changed'),
      ],
    },
  },
];

export const dynamicArray: Walkthrough = { title: 'Add to an array that’s full', steps };

import type { Box, Look } from '../../steps/scene.ts';

/** Empty slots side by side: the memory that an array sits in. */
export function emptySlots(id: string, count: number, row = 0): Box[] {
  return Array.from({ length: count }, (_, column) => ({
    id: `${id}-${column}`,
    text: '',
    column,
    row,
    look: 'empty',
  }));
}

/** Items side by side, each with its text for an id. */
export function itemsInRow(
  items: readonly (string | number)[],
  lookOf: (index: number) => Look = () => 'plain',
): Box[] {
  return items.map((item, column) => ({
    id: `${item}`,
    text: `${item}`,
    column,
    row: 0,
    look: lookOf(column),
  }));
}

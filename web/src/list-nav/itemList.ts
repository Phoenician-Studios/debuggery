import type { Difficulty } from '../difficulty/difficulty.ts';

/** What a list says about each thing to solve in it. */
export interface ListedItem {
  id: string;
  title: string;
  difficulty: Difficulty;
}

/** The list a player is going through, such as a galaxy or every Problem. */
export interface ItemList {
  name: string;
  href: string;
  items: readonly ListedItem[];
  hrefOf: (id: string) => string;
  isDone: (id: string) => boolean;
  /** What to call one that's done, such as "Solved". */
  doneWord: string;
}

export interface Place {
  /** Counted from 1, as people do. */
  number: number;
  previous: ListedItem | undefined;
  next: ListedItem | undefined;
}

/** Where an item is in a list, or null when it isn't there. */
export function placeIn(items: readonly ListedItem[], id: string): Place | null {
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  return { number: index + 1, previous: items[index - 1], next: items[index + 1] };
}

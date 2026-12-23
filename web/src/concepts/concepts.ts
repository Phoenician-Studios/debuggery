import { z } from 'zod';

/**
 * The ideas that lessons and coding problems teach. Both are tagged from this list, which is
 * how a problem finds the lesson to read first and a lesson finds the problems to try next.
 */
const concepts = {
  arrays: { name: 'Arrays', about: 'Walking, slicing and building lists.' },
  references: { name: 'References', about: 'When two names lead to the same object.' },
  'maps-and-sets': { name: 'Map and Set', about: 'Looking things up without searching.' },
  sorting: { name: 'Sorting', about: 'Putting things in the order you mean.' },
  stacks: { name: 'Stacks', about: 'Last in, first out.' },
  closures: { name: 'Closures', about: 'Functions that remember.' },
  timers: { name: 'Timers', about: 'Running something later, or not at all.' },
  async: { name: 'Async', about: 'Promises, and waiting for them.' },
  recursion: { name: 'Recursion', about: 'Functions that call themselves.' },
  'sliding-window': { name: 'Sliding windows', about: 'Following a stretch along a list.' },
  graphs: { name: 'Graphs', about: 'Things that point at each other.' },
  narrowing: { name: 'Narrowing', about: 'Ruling types out, one check at a time.' },
} as const satisfies Record<string, { name: string; about: string }>;

export type ConceptId = keyof typeof concepts;

export const conceptIds = Object.keys(concepts) as ConceptId[];
export const conceptIdSchema = z.enum(conceptIds);

export function conceptName(id: ConceptId): string {
  return concepts[id].name;
}

/** The items tagged with at least one of these concepts, those that share the most first. */
export function relatedBy<T extends { concepts: readonly ConceptId[] }>(
  wanted: readonly ConceptId[],
  items: readonly T[],
): T[] {
  const shared = (item: T) => item.concepts.filter((id) => wanted.includes(id)).length;
  return items.filter((item) => shared(item) > 0).toSorted((a, b) => shared(b) - shared(a));
}

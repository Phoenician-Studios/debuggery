import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { loadIds, saveIds } from '../storedIds.ts';

/** How somebody's own answers went, by question id. The latest one is last. */
export interface SelfMarks {
  had: readonly string[];
  again: readonly string[];
}

export type SelfMark = keyof SelfMarks;

const keys: Readonly<Record<SelfMark, string>> = {
  had: 'debuggery.interview-practice.had',
  again: 'debuggery.interview-practice.again',
};
const subjectsKey = 'debuggery.interview-practice.subjects';

export function loadMarks(store: KeyValueStore): SelfMarks {
  return { had: loadIds(store, keys.had), again: loadIds(store, keys.again) };
}

/** The questions with a mark, however they went. */
export function answeredIds({ had, again }: SelfMarks): readonly string[] {
  return [...had, ...again];
}

export function isAnswered(marks: SelfMarks, id: string): boolean {
  return answeredIds(marks).includes(id);
}

export function hasMarks(store: KeyValueStore): boolean {
  return answeredIds(loadMarks(store)).length > 0;
}

export function saveMarks(store: KeyValueStore, marks: SelfMarks): void {
  saveIds(store, keys.had, marks.had);
  saveIds(store, keys.again, marks.again);
}

/** A question has one mark, the latest. */
export function withMark(marks: SelfMarks, id: string, mark: SelfMark): SelfMarks {
  const others = (ids: readonly string[]) => ids.filter((other) => other !== id);
  const cleared = { had: others(marks.had), again: others(marks.again) };
  return { ...cleared, [mark]: [...cleared[mark], id] };
}

export function markOf({ had, again }: SelfMarks, id: string): SelfMark | undefined {
  if (had.includes(id)) return 'had';
  return again.includes(id) ? 'again' : undefined;
}

export function loadChosenSubjects(store: KeyValueStore): readonly string[] {
  return loadIds(store, subjectsKey);
}

export function saveChosenSubjects(store: KeyValueStore, chosen: readonly string[]): void {
  saveIds(store, subjectsKey, chosen);
}

export function forgetMarks(store: KeyValueStore): void {
  saveMarks(store, { had: [], again: [] });
}

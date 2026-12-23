import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { loadIds, saveIds } from '../storedIds.ts';
import type { LessonSpec } from './lessonSpec.ts';

const readKey = 'debuggery.lessons.read';

/** The ids of the lessons marked as read in this browser. */
export function loadRead(store: KeyValueStore): readonly string[] {
  return loadIds(store, readKey);
}

export function markRead(store: KeyValueStore, lessonId: string, isRead: boolean): void {
  // Read again first, because another tab may have marked something since.
  const read = new Set(loadRead(store));
  if (isRead) read.add(lessonId);
  else read.delete(lessonId);
  saveIds(store, readKey, [...read]);
}

export function forgetRead(store: KeyValueStore): void {
  saveIds(store, readKey, []);
}

export interface ReadingProgress {
  readCount: number;
  /** The first lesson that isn't read, or undefined when they all are. */
  next: LessonSpec | undefined;
}

export function readingProgress(
  lessons: readonly LessonSpec[],
  readIds: readonly string[],
): ReadingProgress {
  const unread = lessons.filter(({ id }) => !readIds.includes(id));
  return { readCount: lessons.length - unread.length, next: unread[0] };
}

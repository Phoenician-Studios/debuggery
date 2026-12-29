import { findLesson, lessonsIn } from '../catalog/lessons.ts';
import type { LessonSpec } from '../catalog/lessonSpec.ts';
import { readingProgress } from '../lesson-links/readLessons.ts';

/**
 * The next unread lesson after the one marked as read last. At the end of a track it goes back to
 * any that were skipped, and it's undefined once the whole track is read.
 */
export function whereYouStopped(readIds: readonly string[]): LessonSpec | undefined {
  const last = readIds.map(findLesson).findLast((lesson) => lesson !== undefined);
  if (!last) return undefined;
  const inTrack = lessonsIn(last.track);
  const after = inTrack.slice(inTrack.indexOf(last) + 1);
  return readingProgress([...after, ...inTrack], readIds).next;
}

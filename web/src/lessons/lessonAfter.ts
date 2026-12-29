import { trackIds } from '../subjects/trackIds.ts';
import { lessonsIn } from './catalog.ts';
import type { LessonSpec } from './lessonSpec.ts';
import { findTrack } from './tracks.ts';

/**
 * The lesson to go on with: the next one in the track, and after the last one the first unread
 * lesson of a track that builds on it. Undefined when no track does, or all of those are read.
 */
export function lessonAfter(
  lesson: LessonSpec,
  readIds: readonly string[],
): LessonSpec | undefined {
  const inTrack = lessonsIn(lesson.track);
  const next = inTrack[inTrack.findIndex(({ id }) => id === lesson.id) + 1];
  if (next) return next;
  return trackIds
    .filter((id) => findTrack(id).after === lesson.track)
    .flatMap(lessonsIn)
    .find(({ id }) => !readIds.includes(id));
}

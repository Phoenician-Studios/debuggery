import { trackIds, type TrackId } from '../subjects/trackIds.ts';
import { lessonSpecSchema, type LessonSpec } from './lessonSpec.ts';

const specs = import.meta.glob<unknown>('../../../lessons/*/lesson.json', {
  eager: true,
  import: 'default',
});

/** Every lesson, track by track and in reading order. `loadLessonParts` gets the text of one. */
export const lessons: readonly LessonSpec[] = Object.values(specs)
  .map((json) => lessonSpecSchema.parse(json))
  .sort((a, b) => trackIds.indexOf(a.track) - trackIds.indexOf(b.track) || a.order - b.order);

export function lessonsIn(track: TrackId): LessonSpec[] {
  return lessons.filter((lesson) => lesson.track === track);
}

export function findLesson(id: string): LessonSpec | undefined {
  return lessons.find((lesson) => lesson.id === id);
}

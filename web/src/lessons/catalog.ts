import { lessonSpecSchema, parseLesson, type LessonPart, type LessonSpec } from './lesson.ts';
import { findTrack, trackIds, type TrackId } from './tracks.ts';

export interface Lesson extends LessonSpec {
  parts: readonly LessonPart[];
}

const specs = import.meta.glob<unknown>('../../../lessons/*/lesson.json', {
  eager: true,
  import: 'default',
});
const texts = import.meta.glob<string>('../../../lessons/*/lesson.md', {
  eager: true,
  query: '?raw',
  import: 'default',
});

/** Every lesson, track by track and in reading order. */
export const lessons: readonly Lesson[] = Object.entries(specs)
  .map(([path, json]) => {
    const spec = lessonSpecSchema.parse(json);
    const text = texts[path.replace('lesson.json', 'lesson.md')] ?? '';
    return { ...spec, parts: parseLesson(text, findTrack(spec.track).codeBlock) };
  })
  .sort((a, b) => trackIds.indexOf(a.track) - trackIds.indexOf(b.track) || a.order - b.order);

export function lessonsIn(track: TrackId): Lesson[] {
  return lessons.filter((lesson) => lesson.track === track);
}

export function findLesson(id: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === id);
}

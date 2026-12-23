import { lessonSpecSchema, parseLesson, type LessonPart, type LessonSpec } from './lesson.ts';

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

/** Every lesson, in reading order. */
export const lessons: readonly Lesson[] = Object.entries(specs)
  .map(([path, spec]) => ({
    ...lessonSpecSchema.parse(spec),
    parts: parseLesson(texts[path.replace('lesson.json', 'lesson.md')] ?? ''),
  }))
  .sort((a, b) => a.order - b.order);

export function findLesson(id: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === id);
}

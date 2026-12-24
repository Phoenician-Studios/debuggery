import type { LessonSpec } from '../lessons/lessonSpec.ts';
import { lessonHref } from '../practice/practiceRoute.ts';

/** Links to lessons, to read as part of a sentence. */
export function LessonNames({ lessons }: { lessons: readonly LessonSpec[] }) {
  return lessons.map(({ id, title }, index) => (
    <span key={id}>
      {index > 0 && ' and '}
      <a href={lessonHref(id)}>{title}</a>
    </span>
  ));
}

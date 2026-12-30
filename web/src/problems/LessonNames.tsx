import { lessonHref } from '../addresses/hrefs.ts';
import { inReadersLanguage } from '../catalog/inLanguage.ts';
import type { LessonSpec } from '../catalog/lessonSpec.ts';
import type { LanguageId } from '../languages/languages.ts';

interface LessonNamesProps {
  lessons: readonly LessonSpec[];
  /** The reader's language. */
  language: LanguageId;
}

/**
 * Links to lessons, to read as part of a sentence. Only where they lead depends on the language, and
 * the names stay the same, so the sentence doesn't change its length when the app takes over a page.
 */
export function LessonNames({ lessons, language }: LessonNamesProps) {
  return lessons.map((lesson, index) => (
    <span key={lesson.id}>
      {index > 0 && ' and '}
      <a href={lessonHref(inReadersLanguage(lesson, language).id)}>{lesson.title}</a>
    </span>
  ));
}

import type { LanguageId } from '../languages/languages.ts';
import { lessons } from './catalog.ts';
import type { LessonSpec } from './lessonSpec.ts';
import type { TrackId } from './trackIds.ts';

/** The tracks that teach a language, with the one their data structures are shown in. */
const trackLanguages: Partial<Record<TrackId, LanguageId>> = {
  javascript: 'typescript',
  java: 'java',
  python: 'python',
};

export function languageOf(track: TrackId): LanguageId | undefined {
  return trackLanguages[track];
}

/** The same lesson in the other languages. None for a lesson that doesn't share its text. */
export function inOtherLanguages({ id, sharedText }: LessonSpec): LessonSpec[] {
  if (!sharedText) return [];
  return lessons.filter((other) => other.sharedText === sharedText && other.id !== id);
}

/** The same lesson in one language, if it has that one. */
export function lessonIn(lesson: LessonSpec, language: LanguageId): LessonSpec | undefined {
  return [lesson, ...inOtherLanguages(lesson)].find(({ track }) => languageOf(track) === language);
}

/** Lessons to link to, each in the reader's language if it has that one. */
export function inReadersLanguage(
  lessons: readonly LessonSpec[],
  language: LanguageId,
): LessonSpec[] {
  return lessons.map((lesson) => lessonIn(lesson, language) ?? lesson);
}

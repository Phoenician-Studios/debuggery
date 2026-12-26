import type { LanguageId } from '../../dsa/languages.ts';
import type { TextPart } from '../lesson.ts';

/** Shared text, or the place where each language has its own. */
export type SharedPart = { kind: 'shared'; html: string } | { kind: 'in-language'; slot: string };

export interface LessonSection {
  id: string;
  /** Missing on the opening. */
  title?: string;
  parts: SharedPart[];
}

export interface PrototypeLesson {
  id: LessonId;
  title: string;
  minutes: number;
  sections: LessonSection[];
  inLanguage: Record<LanguageId, Record<string, TextPart[]>>;
}

export const lessonIds = ['variables', 'recursion'] as const;
export type LessonId = (typeof lessonIds)[number];

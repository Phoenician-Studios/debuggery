import { z } from 'zod/mini';
import type { CodeLanguage } from '../editor/languages.ts';

interface Language {
  name: string;
  /** The latest stable release. `pnpm dsa:check` runs the examples on it, and on no other. */
  version: string;
  /** What an example's file ends with. */
  extension: string;
  /** What code blocks in the notes are marked with. */
  codeBlock: CodeLanguage | 'ts';
}

/** The languages every topic is written in, in the order the switch shows them. */
const languageList = {
  typescript: { name: 'TypeScript', version: '7.1', extension: 'ts', codeBlock: 'ts' },
  java: { name: 'Java', version: '27', extension: 'java', codeBlock: 'java' },
  python: { name: 'Python', version: '3.15', extension: 'py', codeBlock: 'python' },
} as const satisfies Partial<Record<CodeLanguage, Language>>;

export type LanguageId = keyof typeof languageList;

export const languageIds = Object.keys(languageList) as LanguageId[];
export const languageIdSchema = z.enum(languageIds);

export function findLanguage(id: LanguageId): Language {
  return languageList[id];
}

/** Makes one of something for each language. */
export function forEachLanguage<T>(make: (id: LanguageId) => T): Record<LanguageId, T> {
  return Object.fromEntries(languageIds.map((id) => [id, make(id)])) as Record<LanguageId, T>;
}

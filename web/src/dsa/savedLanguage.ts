import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { languageIdSchema, type LanguageId } from './languages.ts';

export const languageKey = 'debuggery.dsa.language';

/** The language the reader chose last, or TypeScript, which is the one that runs on the page. */
export function readSavedLanguage(store: KeyValueStore): LanguageId {
  const saved = languageIdSchema.safeParse(store.getItem(languageKey));
  return saved.success ? saved.data : 'typescript';
}

export function saveLanguage(store: KeyValueStore, language: LanguageId): void {
  store.setItem(languageKey, language);
}

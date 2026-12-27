import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { defaultLanguage, languageIdSchema, type LanguageId } from './languages.ts';

export const languageKey = 'debuggery.dsa.language';

/** The language the reader chose last. */
export function readSavedLanguage(store: KeyValueStore): LanguageId {
  const saved = languageIdSchema.safeParse(store.getItem(languageKey));
  return saved.success ? saved.data : defaultLanguage;
}

export function saveLanguage(store: KeyValueStore, language: LanguageId): void {
  store.setItem(languageKey, language);
}

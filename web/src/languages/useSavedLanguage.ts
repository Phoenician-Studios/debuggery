import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { tellOthers, useSaved } from '../settings/useSaved.ts';
import type { LanguageId } from './languages.ts';
import { readSavedLanguage, saveLanguage } from './savedLanguage.ts';

/** The reader's language, and how to change it for the whole site. */
export function useSavedLanguage(store: KeyValueStore) {
  const language = useSaved(store, readSavedLanguage);
  function choose(chosen: LanguageId) {
    saveLanguage(store, chosen);
    tellOthers();
  }
  return [language, choose] as const;
}

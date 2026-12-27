import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { tellOthers, useSaved } from '../settings/useSaved.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import { defaultLanguage, type LanguageId } from './languages.ts';
import { readSavedLanguage, saveLanguage } from './savedLanguage.ts';

/**
 * The reader's language, and how to change it for the whole site. A built page is the same for
 * everybody, so it starts in TypeScript until the app takes over.
 */
export function useSavedLanguage(store: KeyValueStore) {
  const isTakenOver = useIsTakenOver();
  const saved = useSaved(store, readSavedLanguage);
  const language = isTakenOver ? saved : defaultLanguage;
  function choose(chosen: LanguageId) {
    saveLanguage(store, chosen);
    tellOthers();
  }
  return [language, choose] as const;
}

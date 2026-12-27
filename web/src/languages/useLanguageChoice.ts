import { replaceAddress } from '../addresses/currentAddress.ts';
import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { tellOthers, useSaved } from '../settings/useSaved.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import { defaultLanguage, type LanguageId } from './languages.ts';
import { readSavedLanguage, saveLanguage } from './savedLanguage.ts';

/** The language of a page, and how to change it. The one its address names comes first. */
export function useLanguageChoice(
  store: KeyValueStore,
  named: LanguageId | undefined,
  hrefIn: (language: LanguageId) => string,
) {
  const isTakenOver = useIsTakenOver();
  const saved = useSaved(store, readSavedLanguage);
  const language = named ?? (isTakenOver ? saved : defaultLanguage);
  function choose(chosen: LanguageId) {
    saveLanguage(store, chosen);
    tellOthers();
    // Replaces the address, so Back leaves the page instead of going through every language.
    replaceAddress(hrefIn(chosen));
  }
  return [language, choose] as const;
}

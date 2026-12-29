import { replaceAddress } from '../addresses/currentAddress.ts';
import type { LanguageId } from '../languages/languages.ts';
import { useSavedLanguage } from '../languages/useSavedLanguage.ts';
import type { KeyValueStore } from '../storage/store.ts';

/** The language of a page, and how to change it. The one its address names comes first. */
export function useLanguageChoice(
  store: KeyValueStore,
  named: LanguageId | undefined,
  hrefIn: (language: LanguageId) => string,
) {
  const [saved, save] = useSavedLanguage(store);
  const language = named ?? saved;
  function choose(chosen: LanguageId) {
    save(chosen);
    // Replaces the address, so Back leaves the page instead of going through every language.
    replaceAddress(hrefIn(chosen));
  }
  return [language, choose] as const;
}

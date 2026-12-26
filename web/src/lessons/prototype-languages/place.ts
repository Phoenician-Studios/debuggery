import { useSyncExternalStore } from 'react';
import { defaultLanguage, languageIds, type LanguageId } from '../../dsa/languages.ts';
import { lessonIds, type LessonId } from './content.ts';

export const variants = {
  a: 'One switch for the page',
  b: 'A switch on every example',
  c: 'Next to one you know',
} as const;
export type VariantId = keyof typeof variants;
export const variantIds = Object.keys(variants) as VariantId[];

/** What's on the screen. All of it is in the address, as in `#variables-a-java`. */
export interface Place {
  screen: LessonId | 'list';
  variant: VariantId;
  language: LanguageId;
  /** The one the reader already knows, for the comparison. */
  known: LanguageId;
}

const start: Place = {
  screen: 'variables',
  variant: 'a',
  language: defaultLanguage,
  known: 'java',
};

const oneOf = <T extends string>(all: readonly T[], value: string | undefined, fallback: T): T =>
  all.find((each) => each === value) ?? fallback;

const other = (language: LanguageId): LanguageId =>
  languageIds.find((id) => id !== language) ?? language;

function placeIn(hash: string): Place {
  const [screen, variant, language, known] = hash.slice(1).split('-');
  const chosen = oneOf(languageIds, language, start.language);
  const knownOne = oneOf(languageIds, known, start.known);
  return {
    screen: oneOf([...lessonIds, 'list'] as const, screen, start.screen),
    variant: oneOf(variantIds, variant, start.variant),
    language: chosen,
    known: knownOne === chosen ? other(chosen) : knownOne,
  };
}

export const hashOf = ({ screen, variant, language, known }: Place): string =>
  // The prototype has a page of its own, so its links stay on it.
  // eslint-disable-next-line no-restricted-syntax
  `#${screen}-${variant}-${language}-${known}`;

const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());

export function goTo(place: Place): void {
  history.replaceState(null, '', hashOf(place));
  changed();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  addEventListener('hashchange', changed);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) removeEventListener('hashchange', changed);
  };
}

export const usePlace = (): Place => placeIn(useSyncExternalStore(subscribe, () => location.hash));

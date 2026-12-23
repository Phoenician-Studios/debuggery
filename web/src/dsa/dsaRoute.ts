import { languageIdSchema, type LanguageId } from './languages.ts';

/** The part of the site about data structures and algorithms. */
export type DsaRoute =
  | { screen: 'topics' }
  /** Without a language, the page opens in the one the reader used last. */
  | { screen: 'topic'; topicId: string; language?: LanguageId };

export const topicsHref = '#/dsa';

export function topicHref(topicId: string, language?: LanguageId): string {
  return [topicsHref, topicId, ...(language ? [language] : [])].join('/');
}

const dsaPath = /^#\/dsa(?:\/([a-z0-9-]+))?(?:\/([a-z]+))?\/?$/;

/** Null when the address belongs to another part of the site. */
export function parseDsaRoute(hash: string): DsaRoute | null {
  const match = dsaPath.exec(hash);
  if (!match) return null;
  const [, topicId, language] = match;
  if (!topicId) return { screen: 'topics' };
  const known = languageIdSchema.safeParse(language);
  return { screen: 'topic', topicId, ...(known.success && { language: known.data }) };
}

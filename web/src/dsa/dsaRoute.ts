import { languageIdSchema, type LanguageId } from './languages.ts';
import { subjectOf, type SubjectId } from './subjects.ts';
import type { TopicSpec } from './topic.ts';

/** The parts of the site about Big O, and about data structures and algorithms. */
export type DsaRoute =
  /** Without a language, both open in the one the reader used last. */
  | { screen: 'topics'; subject: SubjectId; language?: LanguageId }
  | { screen: 'topic'; subject: SubjectId; topicId: string; language?: LanguageId };

export function topicsHref(subject: SubjectId, language?: LanguageId): string {
  return [`/#/${subject}`, ...(language ? [language] : [])].join('/');
}

export function topicHref(topic: Pick<TopicSpec, 'id' | 'kind'>, language?: LanguageId): string {
  return [topicsHref(subjectOf(topic.kind).id), topic.id, ...(language ? [language] : [])].join(
    '/',
  );
}

const dsaPath = /^\/#\/(big-o|dsa)(?:\/([a-z0-9-]+))?(?:\/([a-z]+))?\/?$/;

/** Null when the address belongs to another part of the site. */
export function parseDsaRoute(address: string): DsaRoute | null {
  const match = dsaPath.exec(address);
  if (!match) return null;
  const [, base, topicId, language] = match;
  const subject: SubjectId = base === 'big-o' ? 'big-o' : 'dsa';
  if (!topicId) return { screen: 'topics', subject };
  const listLanguage = languageIdSchema.safeParse(topicId);
  if (listLanguage.success) return { screen: 'topics', subject, language: listLanguage.data };
  const known = languageIdSchema.safeParse(language);
  return { screen: 'topic', subject, topicId, ...(known.success && { language: known.data }) };
}

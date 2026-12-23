import { languageIdSchema, type LanguageId } from './languages.ts';
import { subjectOf, type SubjectId } from './subjects.ts';
import type { TopicSpec } from './topic.ts';

/** The parts of the site about Big O, and about data structures and algorithms. */
export type DsaRoute =
  | { screen: 'topics'; subject: SubjectId }
  /** Without a language, the page opens in the one the reader used last. */
  | { screen: 'topic'; subject: SubjectId; topicId: string; language?: LanguageId };

export const topicsHref = (subject: SubjectId) => `#/${subject}`;

export function topicHref(topic: Pick<TopicSpec, 'id' | 'kind'>, language?: LanguageId): string {
  return [topicsHref(subjectOf(topic.kind).id), topic.id, ...(language ? [language] : [])].join(
    '/',
  );
}

const dsaPath = /^#\/(big-o|dsa)(?:\/([a-z0-9-]+))?(?:\/([a-z]+))?\/?$/;

/** Null when the address belongs to another part of the site. */
export function parseDsaRoute(hash: string): DsaRoute | null {
  const match = dsaPath.exec(hash);
  if (!match) return null;
  const [, base, topicId, language] = match;
  const subject: SubjectId = base === 'big-o' ? 'big-o' : 'dsa';
  if (!topicId) return { screen: 'topics', subject };
  const known = languageIdSchema.safeParse(language);
  return { screen: 'topic', subject, topicId, ...(known.success && { language: known.data }) };
}

import { routeAt } from '../addresses/route.ts';
import type { LanguageId } from './languages.ts';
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

/** Null when the address belongs to another part of the site. */
export function parseDsaRoute(address: string): DsaRoute | null {
  const route = routeAt(address);
  return route.screen === 'topics' || route.screen === 'topic' ? route : null;
}

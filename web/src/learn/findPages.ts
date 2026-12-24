import { distanceTo, wordsIn } from '../search/matchWords.ts';
import type { Subject, SubjectPage } from './categories.ts';

export interface FoundPage {
  page: SubjectPage;
  subject: Subject;
}

/** The pages that have every word of the search, best match first. */
export function findPages(search: string, subjects: readonly Subject[]): FoundPage[] {
  const words = wordsIn(search);
  if (words.length === 0) return [];
  return subjects
    .flatMap((subject) => subject.pages.map((page) => ({ page, subject })))
    .map((found) => ({ found, distance: distanceTo(words, textsOf(found)) }))
    .filter(({ distance }) => distance < Infinity)
    .toSorted((a, b) => a.distance - b.distance)
    .map(({ found }) => found);
}

function textsOf({ page, subject }: FoundPage): string[] {
  return [page.title, page.terms.join(' '), `${subject.name} ${page.summary}`];
}

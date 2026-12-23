import type { Subject, SubjectPage } from './shelves.ts';

export interface FoundPage {
  page: SubjectPage;
  subject: Subject;
}

/**
 * The pages that have every word of the search, best match first. A word can be the start of a
 * longer one, so results show up while the player is still typing.
 */
export function findPages(search: string, subjects: readonly Subject[]): FoundPage[] {
  const words = plain(search).split(' ').filter(Boolean);
  if (words.length === 0) return [];
  return subjects
    .flatMap((subject) => subject.pages.map((page) => ({ page, subject })))
    .map((found) => ({ found, distance: distanceTo(words, found) }))
    .filter(({ distance }) => distance < Infinity)
    .toSorted((a, b) => a.distance - b.distance)
    .map(({ found }) => found);
}

/** Adds up how far down each word was found: the title, then other names, then everything else. */
function distanceTo(words: readonly string[], { page, subject }: FoundPage): number {
  const places = [page.title, page.terms.join(' '), `${subject.name} ${page.summary}`].map(plain);
  return words
    .map((word) => Math.min(...places.map((text, depth) => depth + distanceIn(text, word))))
    .reduce((sum, distance) => sum + distance, 0);
}

/** 0 for a whole word, a half for the start of one, and infinity when it isn't there. */
function distanceIn(text: string, word: string): number {
  const padded = ` ${text} `;
  if (padded.includes(` ${word} `)) return 0;
  return padded.includes(` ${word}`) || padded.includes(` ${singular(word)}`) ? 0.5 : Infinity;
}

const singular = (word: string) => word.replace(/(?<=..[^ius])s$/, '');

/** Small letters and single spaces, without the marks that people leave out or type differently. */
function plain(text: string): string {
  return text
    .toLowerCase()
    .replaceAll('’', "'")
    .replace(/[@()",:;?!-]|\.(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

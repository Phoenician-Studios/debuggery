import type { TrackId } from '../subjects/trackIds.ts';

/** What a question is about: the track of its lesson, or data structures and algorithms. */
export type QuestionSubject = TrackId | 'dsa';

/** An "Explain it" question, read from its page when the site is built. */
export interface PracticeQuestion {
  /** The page it's from. Lessons and topics have separate lists of ids, so both count. */
  source: 'lesson' | 'topic';
  pageId: string;
  /** The title of that page, and its address. */
  title: string;
  href: string;
  subject: QuestionSubject;
  /** HTML, for its code. */
  question: string;
  /** What a good answer covers, as HTML. */
  points: readonly string[];
}

/** Names a question in addresses and in the browser's storage, as in "lesson/closures". */
export function questionId({
  source,
  pageId,
}: Pick<PracticeQuestion, 'source' | 'pageId'>): string {
  return `${source}/${pageId}`;
}

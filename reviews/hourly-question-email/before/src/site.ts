import { randomUUID } from 'node:crypto';
import type { QuestionStore } from './questionStore.ts';

export interface Site {
  questions: QuestionStore;
}

/** What the app sends. */
export interface SentQuestion {
  text: string;
  /** When it was sent, in UTC, by the phone's clock. Without a connection it's delivered later. */
  sentAt: string;
}

/** Runs when a question arrives. */
export function receiveQuestion(site: Site, { text, sentAt }: SentQuestion): void {
  site.questions.save({ id: randomUUID(), text, sentAt });
}

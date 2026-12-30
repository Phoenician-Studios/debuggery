import { randomUUID } from 'node:crypto';
import type { QuestionStore } from './questionStore.ts';

export interface Site {
  questions: QuestionStore;
}

/** What the app sends. */
export interface SentQuestion {
  text: string;
  /** When it was sent, by the phone's clock. Always in UTC, like 2027-02-01T10:05:00.000Z. */
  sentAt: string;
}

/** Runs when a question arrives. A phone without a connection delivers it later. */
export function receiveQuestion(site: Site, { text, sentAt }: SentQuestion): void {
  site.questions.save({ id: randomUUID(), text, sentAt });
}

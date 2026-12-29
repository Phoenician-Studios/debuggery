import { randomUUID } from 'node:crypto';
import { sendOfficeNotice, type Mailer, type NoticeResult } from './officeNotice.ts';
import type { QuestionStore } from './questionStore.ts';

export interface Site {
  questions: QuestionStore;
  mailer: Mailer;
  /** Where the hourly email goes. Without one, none is sent. */
  officeAddress?: string;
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

/** Runs once an hour. The result goes into the log. */
export async function runHourly(site: Site): Promise<NoticeResult> {
  return sendOfficeNotice(site);
}

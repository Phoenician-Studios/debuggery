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
  /** When it was sent, by the phone's clock. Always in UTC, like 2027-02-01T10:05:00.000Z. */
  sentAt: string;
}

/** Runs when a question arrives. A phone without a connection delivers it later. */
export function receiveQuestion(site: Site, { text, sentAt }: SentQuestion): void {
  site.questions.save({ id: randomUUID(), text, sentAt });
}

/** Runs once an hour. The result goes into the log. */
export async function runHourly(site: Site): Promise<NoticeResult> {
  return sendOfficeNotice(site);
}

import { randomUUID } from 'node:crypto';
import { sendOfficeNotice, type Mailer, type NoticeResult } from './officeNotice.ts';
import type { QuestionStore } from './questionStore.ts';

export interface SpamFilter {
  /** Asks another company's service, which can take a few seconds. */
  isSpam(text: string): Promise<boolean>;
}

export interface Site {
  questions: QuestionStore;
  spamFilter: SpamFilter;
  mailer: Mailer;
  /** Where the hourly email goes. Without one, none is sent. */
  officeAddress?: string;
}

/** Runs when somebody sends the form. */
export async function receiveQuestion(site: Site, text: string, now: Date): Promise<void> {
  const question = { id: randomUUID(), text, sentAt: now.toISOString() };
  if (await site.spamFilter.isSpam(text)) return;
  site.questions.save(question);
}

/** Runs once an hour. The result goes into the log. */
export async function runHourly(site: Site): Promise<NoticeResult> {
  return sendOfficeNotice(site);
}

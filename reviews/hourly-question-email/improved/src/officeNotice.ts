import type { QuestionStore } from './questionStore.ts';

export interface Email {
  to: string;
  subject: string;
  text: string;
}

export interface Mailer {
  /** Rejects with an error that has a `code` when the email service refuses. */
  send(email: Email): Promise<void>;
}

export interface NoticeResult {
  newQuestions: number;
  isSent: boolean;
}

interface Office {
  questions: QuestionStore;
  mailer: Mailer;
  officeAddress?: string;
}

/** Tells the office by email that questions have arrived, but never what's in them. */
export async function sendOfficeNotice(office: Office): Promise<NoticeResult> {
  const { questions, mailer, officeAddress } = office;
  const found = questions.findNew();
  const newQuestions = found.length;
  if (newQuestions === 0 || !officeAddress) return { newQuestions, isSent: false };

  await deliver(mailer, {
    to: officeAddress,
    subject: `${newQuestions} new ${newQuestions === 1 ? 'question' : 'questions'}`,
    text: noticeText,
  });
  // Afterwards, so that an email that fails is tried again with the next one.
  questions.markAnnounced(found);
  return { newQuestions, isSent: true };
}

const noticeText = `People have asked something in the app. You can read their questions here:
https://music.example/office/questions

You get at most one of these emails an hour, and none when nothing new arrives.
`;

async function deliver(mailer: Mailer, email: Email): Promise<void> {
  const problem = await mailer.send(email).then(() => null, codeOf);
  // The email service's own message can hold the address, so only its code goes any further.
  if (problem !== null) throw new Error(`The email wasn't sent: ${problem}`);
}

function codeOf(error: unknown): string {
  if (!(error instanceof Error)) return 'unknown';
  return 'code' in error ? String(error.code) : error.name;
}

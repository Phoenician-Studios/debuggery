import type { Env } from './env.ts';
import { findNewMessages, markAnnounced, type NewMessages } from './noticeStore.ts';

interface NoticeResult {
  newMessages: number;
  isSent: boolean;
}

/** Tells the owner by email that messages have arrived, but never what's in them. ADR 0057 */
export async function sendInboxNotice({ DB, EMAIL, NOTICE_ADDRESS }: Env): Promise<NoticeResult> {
  const messages = await findNewMessages(DB);
  const newMessages = messages.feedbackIds.length + messages.ticketNumbers.length;
  if (newMessages === 0 || !NOTICE_ADDRESS) return { newMessages, isSent: false };

  await deliver(EMAIL, {
    from: { name: 'Debuggery', email: 'inbox@debuggery.io' },
    to: NOTICE_ADDRESS,
    subject: `${newMessages} new ${newMessages === 1 ? 'message' : 'messages'} on Debuggery`,
    text: noticeText(messages),
  });
  // Afterwards, so that an email that fails is tried again with the next one.
  await markAnnounced(DB, messages);
  return { newMessages, isSent: true };
}

function noticeText({ feedbackIds, ticketNumbers }: NewMessages): string {
  const inboxes = [
    { name: 'Support tickets', count: ticketNumbers.length, page: 'support' },
    { name: 'Feedback', count: feedbackIds.length, page: 'feedback' },
  ];
  const lines = inboxes
    .filter(({ count }) => count > 0)
    .map(({ name, count, page }) => `${name}: ${count}\nhttps://debuggery.io/#/admin/${page}\n`);
  return `${lines.join('\n')}
You get at most one of these emails an hour, and none when nothing new arrives.
`;
}

async function deliver(mailer: SendEmail, email: EmailMessageBuilder): Promise<void> {
  const problem = await mailer.send(email).then(() => null, codeOf);
  // Cloudflare's own message can hold the address, so only its code goes any further.
  if (problem) throw new Error(`The email wasn’t sent: ${problem}`);
}

function codeOf(error: unknown): string {
  if (!(error instanceof Error)) return 'unknown';
  return 'code' in error ? String(error.code) : error.name;
}

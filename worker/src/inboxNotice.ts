import type { Env } from './env.ts';
import { findNewMessages, findRefusedDays, markAnnounced } from './noticeStore.ts';

interface News {
  newMessages: number;
  /** How many accounts had many requests refused in a day. */
  accountsToLookAt: number;
}

/**
 * Tells the owner by email that messages have arrived or that an account needs a look, but never
 * what somebody wrote or whose account it is. ADR 0057 and 0081
 */
export async function sendInboxNotice(
  { DB, EMAIL, NOTICE_ADDRESS }: Env,
  now: Date,
): Promise<News & { isSent: boolean }> {
  const messages = await findNewMessages(DB);
  const refusedDays = await findRefusedDays(DB, now);
  const news = {
    newMessages: messages.length,
    accountsToLookAt: new Set(refusedDays.map(({ playerId }) => playerId)).size,
  };
  const isNothingNew = news.newMessages === 0 && news.accountsToLookAt === 0;
  if (isNothingNew || !NOTICE_ADDRESS) return { ...news, isSent: false };

  await deliver(EMAIL, {
    from: { name: 'Debuggery', email: 'inbox@debuggery.io' },
    to: NOTICE_ADDRESS,
    ...writeNotice(news),
  });
  // Afterwards, so that an email that fails is tried again with the next one.
  await markAnnounced(DB, messages, refusedDays);
  return { ...news, isSent: true };
}

const messagesText = `Somebody used the feedback form. You can read what they wrote here:
https://debuggery.io/#/admin/feedback`;

const accountsText = `At least one account had many requests refused in one day. That can be somebody attacking the site, or a page of ours that went wrong. The accounts with the most refused requests are on top here:
https://debuggery.io/#/admin/accounts

What to look for, and what to do then:
https://github.com/Phoenician-Studios/debuggery/blob/main/docs/misuse.md`;

const closingText = `You get at most one of these emails an hour, and none when there's nothing new.
`;

function writeNotice({ newMessages, accountsToLookAt }: News): { subject: string; text: string } {
  const counts: string[] = [];
  const texts: string[] = [];
  if (newMessages > 0) {
    counts.push(`${newMessages} new ${newMessages === 1 ? 'message' : 'messages'}`);
    texts.push(messagesText);
  }
  if (accountsToLookAt > 0) {
    counts.push(
      `${accountsToLookAt} ${accountsToLookAt === 1 ? 'account' : 'accounts'} to look at`,
    );
    texts.push(accountsText);
  }
  return {
    subject: `${counts.join(' and ')} on Debuggery`,
    text: [...texts, closingText].join('\n\n'),
  };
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

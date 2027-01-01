import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import worker from '../src/index.ts';
import { saveFeedback } from '../src/feedbackStore.ts';
import { startSession } from '../src/sessions.ts';

const address = 'owner@example.com';

const send = (message: string, sentAt: string) =>
  saveFeedback(env.DB, { kind: 'bug', message, page: null }, new Date(sentAt));

/** Somebody with an account, whose id in our database is their id on GitHub. */
const signUp = (id: number) =>
  startSession(env.DB, { provider: 'github', id, username: `player-${id}` }, new Date());

const refuse = (playerId: number, day: string, count: number, reason = 'invalid-body') =>
  env.DB.prepare('INSERT INTO refusals (github_id, day, reason, count) VALUES (?, ?, ?, ?)')
    .bind(playerId, day, reason, count)
    .run();

let errors: ReturnType<typeof vi.spyOn>;
let emails: EmailMessageBuilder[];
const deliver = async (email: EmailMessage | EmailMessageBuilder) => {
  emails.push(email as EmailMessageBuilder);
  return { messageId: 'an-id' };
};

/** Runs what's scheduled for every hour, with a mailbox that keeps what it's given. */
const runHourly = (at: string, settings: Partial<typeof env> = { NOTICE_ADDRESS: address }) =>
  worker.scheduled(
    { scheduledTime: Date.parse(at), cron: '43 * * * *', noRetry: () => undefined },
    { ...env, EMAIL: { send: deliver }, ...settings },
  );

const subjects = () => emails.map(({ subject }) => subject);

beforeEach(async () => {
  emails = [];
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  await env.DB.prepare('DELETE FROM feedback').run();
  await env.DB.prepare('DELETE FROM players').run();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('the inbox notice', () => {
  it('says how many messages arrived and where to read them, and nothing they say', async () => {
    await send('The Run button does nothing', '2026-12-28T10:05:00.000Z');
    await send('More SQL, please', '2026-12-28T10:20:00.000Z');
    await runHourly('2026-12-28T10:43:00Z');

    expect(emails).toEqual([
      {
        from: { name: 'Debuggery', email: 'inbox@debuggery.io' },
        to: address,
        subject: '2 new messages on Debuggery',
        text: expect.stringContaining('https://debuggery.io/#/admin/feedback'),
      },
    ]);
    expect(JSON.stringify(emails)).not.toMatch(/Run button|SQL/);
  });

  it('stays quiet until something arrives, and never counts a message twice', async () => {
    await runHourly('2026-12-28T09:43:00Z');
    expect(emails).toEqual([]);

    await send('First', '2026-12-28T10:05:00.000Z');
    await runHourly('2026-12-28T10:43:00Z');
    await runHourly('2026-12-28T11:43:00Z');
    expect(subjects()).toEqual(['1 new message on Debuggery']);

    await send('Second', '2026-12-28T12:05:00.000Z');
    await send('Third', '2026-12-28T12:06:00.000Z');
    await runHourly('2026-12-28T12:43:00Z');
    expect(subjects()).toEqual(['1 new message on Debuggery', '2 new messages on Debuggery']);
  });

  it('counts a message that was still being saved when the last email went out', async () => {
    await send('First', '2026-12-28T10:42:59.900Z');
    await runHourly('2026-12-28T10:43:00Z', {
      NOTICE_ADDRESS: address,
      EMAIL: {
        send: async (email: EmailMessage | EmailMessageBuilder) => {
          await send('Sent before the first, and saved after it', '2026-12-28T10:42:59.800Z');
          return deliver(email);
        },
      },
    });
    await runHourly('2026-12-28T11:43:00Z');

    expect(subjects()).toEqual(['1 new message on Debuggery', '1 new message on Debuggery']);
  });

  it('leaves out what an admin has handled already', async () => {
    await send('Seen', '2026-12-28T10:05:00.000Z');
    await env.DB.exec('UPDATE feedback SET is_handled = 1');
    await runHourly('2026-12-28T10:43:00Z');

    expect(emails).toEqual([]);
  });

  it('logs a failure without the address, and tries again an hour later', async () => {
    const refusal = Object.assign(new Error(`${address} isn’t confirmed`), {
      code: 'E_RECIPIENT_NOT_ALLOWED',
    });
    await send('First', '2026-12-28T10:05:00.000Z');
    const failing = runHourly('2026-12-28T10:43:00Z', {
      NOTICE_ADDRESS: address,
      EMAIL: { send: () => Promise.reject(refusal) },
    });

    // Cloudflare logs what's thrown here, so the address can't be in that either.
    await expect(failing).rejects.toThrow('The email wasn’t sent: E_RECIPIENT_NOT_ALLOWED');
    const line = String(errors.mock.calls[0]?.[0]);
    expect(line).toContain('"event":"inbox-notice"');
    expect(line).toContain('E_RECIPIENT_NOT_ALLOWED');
    expect(line).not.toContain(address);

    await runHourly('2026-12-28T11:43:00Z');
    expect(subjects()).toEqual(['1 new message on Debuggery']);
  });

  it('does nothing while no address is set', async () => {
    await send('First', '2026-12-28T10:05:00.000Z');
    await runHourly('2026-12-28T10:43:00Z', {});
    expect(emails).toEqual([]);

    // It isn't forgotten either.
    await runHourly('2026-12-28T11:43:00Z');
    expect(subjects()).toEqual(['1 new message on Debuggery']);
  });
});

describe('accounts that had many requests refused', () => {
  it('says how many there are and where to look, and never which ones', async () => {
    await signUp(711);
    await signUp(712);
    await signUp(713);
    await refuse(711, '2026-12-28', 60, 'invalid-body');
    await refuse(711, '2026-12-28', 40, 'too-many');
    await refuse(712, '2026-12-28', 100);
    // Few enough for a page that stayed open through a release.
    await refuse(713, '2026-12-28', 99);
    await runHourly('2026-12-28T10:43:00Z');

    expect(subjects()).toEqual(['2 accounts to look at on Debuggery']);
    expect(emails[0]?.text).toContain('https://debuggery.io/#/admin/accounts');
    expect(JSON.stringify(emails)).not.toMatch(/71[123]/);
  });

  it('doesn’t announce the same account twice for one day', async () => {
    await signUp(711);
    await refuse(711, '2026-12-28', 100);
    await runHourly('2026-12-28T10:43:00Z');
    // It goes on, for a reason it didn't have before.
    await refuse(711, '2026-12-28', 500, 'too-many');
    await runHourly('2026-12-28T11:43:00Z');
    expect(subjects()).toEqual(['1 account to look at on Debuggery']);

    await refuse(711, '2026-12-29', 100);
    await runHourly('2026-12-29T10:43:00Z');
    expect(subjects()).toEqual([
      '1 account to look at on Debuggery',
      '1 account to look at on Debuggery',
    ]);
  });

  it('leaves out an account that an admin has blocked already', async () => {
    await signUp(711);
    await refuse(711, '2026-12-28', 100);
    await env.DB.prepare("UPDATE players SET standing = 'blocked'").run();
    await runHourly('2026-12-28T10:43:00Z');

    expect(emails).toEqual([]);
  });

  it('goes back as far as the list in admin does, which is 7 days', async () => {
    await signUp(711);
    await refuse(711, '2026-12-21', 100);
    await runHourly('2026-12-28T10:43:00Z');
    expect(emails).toEqual([]);

    await refuse(711, '2026-12-22', 100);
    await runHourly('2026-12-28T11:43:00Z');
    expect(subjects()).toEqual(['1 account to look at on Debuggery']);
  });

  it('puts messages and accounts in one email, and tries both again when it fails', async () => {
    await send('First', '2026-12-28T10:05:00.000Z');
    await signUp(711);
    await refuse(711, '2026-12-28', 100);
    const failing = runHourly('2026-12-28T10:43:00Z', {
      NOTICE_ADDRESS: address,
      EMAIL: { send: () => Promise.reject(new Error('Not now')) },
    });
    await expect(failing).rejects.toThrow();
    await runHourly('2026-12-28T11:43:00Z');

    expect(subjects()).toEqual(['1 new message and 1 account to look at on Debuggery']);
    expect(emails[0]?.text).toContain('https://debuggery.io/#/admin/feedback');
    expect(emails[0]?.text).toContain('https://debuggery.io/#/admin/accounts');
  });
});

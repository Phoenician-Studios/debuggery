import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import worker from '../src/index.ts';
import { saveFeedback } from '../src/feedbackStore.ts';
import { saveTicket } from '../src/supportTicketStore.ts';

const address = 'owner@example.com';

const send = (message: string, sentAt: string) =>
  saveFeedback(env.DB, { kind: 'bug', message, page: null }, new Date(sentAt));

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
  await env.DB.prepare('DELETE FROM support_tickets').run();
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

  it('counts support tickets too, and links to each kind that has something new', async () => {
    const ask = (message: string, sentAt: string) =>
      saveTicket(env.DB, { email: 'sam@example.com', message, page: null }, new Date(sentAt));
    await ask('I can’t sign in', '2026-12-28T10:05:00.000Z');
    await runHourly('2026-12-28T10:43:00Z');
    await ask('My progress is gone', '2026-12-28T11:05:00.000Z');
    await send('More SQL, please', '2026-12-28T11:06:00.000Z');
    await send('And more Java', '2026-12-28T11:07:00.000Z');
    await runHourly('2026-12-28T11:43:00Z');
    await runHourly('2026-12-28T12:43:00Z');

    const support = 'Support tickets: 1\nhttps://debuggery.io/#/admin/support\n';
    const feedback = 'Feedback: 2\nhttps://debuggery.io/#/admin/feedback\n';
    const texts = emails.map(({ text }) => text);
    expect(subjects()).toEqual(['1 new message on Debuggery', '3 new messages on Debuggery']);
    expect(texts[0]).toContain(support);
    expect(texts[0]).not.toContain('Feedback');
    expect(texts[1]).toContain(`${support}\n${feedback}`);
    expect(JSON.stringify(emails)).not.toMatch(/sam@example|sign in|progress|SQL|Java/);
  });

  it('leaves out a ticket that’s been answered or closed already', async () => {
    const ticket = { email: 'sam@example.com', message: 'Hi', page: null };
    await saveTicket(env.DB, ticket, new Date('2026-12-28T10:05:00.000Z'));
    await env.DB.exec("UPDATE support_tickets SET state = 'answered'");
    await runHourly('2026-12-28T10:43:00Z');

    expect(emails).toEqual([]);
  });
});

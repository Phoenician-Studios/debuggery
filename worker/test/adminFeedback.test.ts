import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { feedbackListSchema, maxFeedbackShown } from '../../shared/adminFeedback.ts';
import worker from '../src/index.ts';
import { saveFeedback } from '../src/feedbackStore.ts';
import { startSession } from '../src/sessions.ts';

const site = 'https://debuggery.test';
const adminId = 5550142;

const send = (message: string, sentAt: string) =>
  saveFeedback(env.DB, { kind: 'bug', message, page: '/problems/chunk' }, new Date(sentAt));

async function ask(path: string, options: { method?: string; body?: string } = {}) {
  const admin = { provider: 'github', id: adminId, username: 'mira-dev' } as const;
  const token = await startSession(env.DB, admin, new Date());
  return worker.fetch(
    new Request(`${site}${path}`, {
      ...options,
      headers: { Cookie: `__Host-session=${token}`, Origin: site },
    }),
    { ...env, ADMINS: `github:${adminId}` },
  );
}

async function readFeedback() {
  const response = await ask('/api/admin/feedback');
  expect(response.status).toBe(200);
  return feedbackListSchema.parse(await response.json()).messages;
}

let logs: ReturnType<typeof vi.spyOn>[];

beforeEach(async () => {
  logs = (['log', 'error'] as const).map((level) =>
    vi.spyOn(console, level).mockImplementation(() => undefined),
  );
  await env.DB.prepare('DELETE FROM feedback').run();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('GET /api/admin/feedback', () => {
  it('lists what visitors sent, the newest first', async () => {
    await send('The Run button does nothing', '2026-12-02T10:00:00.000Z');
    await send('<b>More</b> bugs, please', '2026-12-28T10:00:00.000Z');

    expect(await readFeedback()).toEqual([
      {
        id: expect.any(String),
        kind: 'bug',
        message: '<b>More</b> bugs, please',
        page: '/problems/chunk',
        sentAt: '2026-12-28T10:00:00.000Z',
        isHandled: false,
      },
      expect.objectContaining({ message: 'The Run button does nothing' }),
    ]);
  });

  it('leaves out the oldest when there are too many, but never for the handled ones', async () => {
    const minute = (count: number) => new Date(Date.UTC(2026, 11, 28, 0, count)).toISOString();
    const add = (count: number, isHandled: number) =>
      env.DB.prepare(
        `INSERT INTO feedback (id, kind, message, sent_at, is_handled)
         VALUES (?1, 'idea', ?1, ?2, ?3)`,
      ).bind(`${isHandled ? 'handled' : 'open'} ${count}`, minute(count), isHandled);
    const counts = Array.from({ length: maxFeedbackShown + 1 }, (_, count) => count);
    await env.DB.batch([
      ...counts.map((count) => add(count, 0)),
      ...counts.map((count) => add(1000 + count, 1)),
    ]);

    const messages = await readFeedback();
    const open = messages.filter(({ isHandled }) => !isHandled).map(({ message }) => message);
    expect(messages).toHaveLength(2 * maxFeedbackShown);
    expect(open[0]).toBe(`open ${maxFeedbackShown}`);
    expect(open.at(-1)).toBe('open 1');
  });
});

describe('POST /api/admin/feedback/handled', () => {
  const mark = (body: unknown) =>
    ask('/api/admin/feedback/handled', { method: 'POST', body: JSON.stringify(body) });

  it('marks a message as handled, and unmarks it', async () => {
    await send('First', '2026-12-02T10:00:00.000Z');
    await send('Second', '2026-12-28T10:00:00.000Z');
    const [second] = await readFeedback();
    const handled = async () =>
      (await readFeedback()).filter(({ isHandled }) => isHandled).map(({ message }) => message);

    expect((await mark({ id: second?.id, isHandled: true })).status).toBe(204);
    expect(await handled()).toEqual(['Second']);

    expect((await mark({ id: second?.id, isHandled: false })).status).toBe(204);
    expect(await handled()).toEqual([]);
  });

  it('says so when the message has been deleted', async () => {
    expect((await mark({ id: 'gone', isHandled: true })).status).toBe(410);
  });

  it.each([{ id: 'a' }, { isHandled: true }, { id: 'a', isHandled: 1 }])(
    'turns down %j',
    async (body) => {
      expect((await mark(body)).status).toBe(400);
    },
  );

  it('never logs what a visitor wrote', async () => {
    await send('Please don’t log me', '2026-12-28T10:00:00.000Z');
    const [message] = await readFeedback();
    await mark({ id: message?.id, isHandled: true });

    const lines = JSON.stringify(logs.map((log) => log.mock.calls));
    expect(lines).toContain('/api/admin/feedback/handled');
    expect(lines).not.toContain('log me');
  });
});

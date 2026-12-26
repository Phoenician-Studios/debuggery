import { env, exports } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { maxFeedbackPerDay } from '../src/feedbackStore.ts';

const site = 'https://debuggery.test';
const message = 'The Run button does nothing';
const feedback = { kind: 'bug', message, page: '/problems/chunk' };

let visitors = 0;
/** Each call comes from an address of its own, unless the test names one. */
const send = (body: unknown, headers: Record<string, string> = {}) =>
  exports.default.fetch(
    new Request(`${site}/api/feedback`, {
      method: 'POST',
      headers: { Origin: site, 'CF-Connecting-IP': `203.0.113.${(visitors += 1)}`, ...headers },
      body: JSON.stringify(body),
    }),
  );

const saved = async () => (await env.DB.prepare('SELECT * FROM feedback').all()).results;

let info: ReturnType<typeof vi.spyOn>;
let errors: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  await env.DB.prepare('DELETE FROM feedback').run();
  info = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('POST /api/feedback', () => {
  it('saves the message with the page and the time', async () => {
    const response = await send(feedback);

    expect(response.status).toBe(204);
    expect(await saved()).toEqual([
      {
        ...feedback,
        id: expect.any(String),
        sent_at: expect.stringMatching(/^\d{4}-.*Z$/),
        is_handled: 0,
        is_announced: 0,
      },
    ]);
  });

  it('never logs the message or the address it came from', async () => {
    const address = { 'CF-Connecting-IP': '198.51.100.7' };
    await send(feedback, address);
    await send({ ...feedback, kind: 'praise' }, address);

    const lines = JSON.stringify([info.mock.calls, errors.mock.calls]);
    expect(lines).toContain('"status\\":204');
    expect(lines).toContain('"status\\":400');
    expect(lines).not.toContain(message);
    expect(lines).not.toContain('198.51.100.7');
  });

  it.each([
    ['nothing written', { ...feedback, message: ' \n ' }],
    ['only a control character', { ...feedback, message: '\u0000' }],
    ['a message that is too long', { ...feedback, message: 'a'.repeat(2001) }],
    ['an unknown kind', { ...feedback, kind: 'praise' }],
    ['a page that is not an address here', { ...feedback, page: 'https://example.com' }],
  ])('turns down %s', async (_what, body) => {
    expect((await send(body)).status).toBe(400);
    expect(await saved()).toEqual([]);
  });

  it('turns down a request from another site', async () => {
    expect((await send(feedback, { Origin: 'https://example.com' })).status).toBe(403);
    expect(await saved()).toEqual([]);
  });

  it('stops one address that keeps sending, and nobody else', async () => {
    const flooder = { 'CF-Connecting-IP': '198.51.100.8' };
    const statuses = [];
    for (let sent = 0; sent < 6; sent += 1) statuses.push((await send(feedback, flooder)).status);

    expect(statuses).toEqual([204, 204, 204, 204, 204, 429]);
    expect((await send(feedback)).status).toBe(204);
  });

  it('takes a limited number of messages a day', async () => {
    const insert = env.DB.prepare(
      "INSERT INTO feedback (id, kind, message, sent_at) VALUES (?, 'idea', 'Hi', ?)",
    );
    const now = new Date().toISOString();
    await env.DB.batch(
      Array.from({ length: maxFeedbackPerDay }, (_, index) => insert.bind(`${index}`, now)),
    );
    const response = await send(feedback);

    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ error: 'too-many' });

    // Yesterday's messages don't count.
    await env.DB.exec("UPDATE feedback SET sent_at = '2020-01-01' WHERE id = '0'");
    expect((await send(feedback)).status).toBe(204);
  });
});

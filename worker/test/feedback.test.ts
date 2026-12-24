import { env, exports } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { maxFeedbackPerDay } from '../src/feedbackStore.ts';
import worker from '../src/index.ts';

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
const hasTicket = () =>
  vi.waitFor(async () => expect((await saved())[0]?.filed_at).toEqual(expect.any(String)));

const later = new Date('2030-01-01T09:17:00Z');
const runDailyJobs = (jobEnv = env) =>
  worker.scheduled({ scheduledTime: later.getTime(), cron: '', noRetry: () => undefined }, jobEnv);

let jira: ReturnType<typeof vi.fn<typeof fetch>>;
let info: ReturnType<typeof vi.spyOn>;
let errors: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  await env.DB.prepare('DELETE FROM feedback').run();
  info = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  jira = vi.fn<typeof fetch>(async () => Response.json({ key: 'DEB-200' }, { status: 201 }));
  vi.stubGlobal('fetch', jira);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('POST /api/feedback', () => {
  it('saves the message and files a ticket for it', async () => {
    const response = await send(feedback);

    expect(response.status).toBe(204);
    await hasTicket();
    expect(await saved()).toMatchObject([{ kind: 'bug', message, page: '/problems/chunk' }]);

    const [address, request] = jira.mock.calls[0] ?? [];
    expect(address).toBe('https://jira.test/rest/api/3/issue');
    expect(request?.headers).toMatchObject({ Authorization: 'Bearer test-token' });
    expect(JSON.parse(String(request?.body)).fields).toMatchObject({
      project: { key: 'DEB' },
      issuetype: { name: 'Bug' },
      summary: `Feedback: ${message}`,
      labels: ['visitor-feedback', 'site-dev'],
    });
  });

  it('never logs the message or the address it came from', async () => {
    await send(feedback, { 'CF-Connecting-IP': '198.51.100.7' });
    await hasTicket();
    jira.mockResolvedValue(Response.json({ errors: { summary: message } }, { status: 400 }));
    await send(feedback, { 'CF-Connecting-IP': '198.51.100.7' });
    await vi.waitFor(() => expect(errors).toHaveBeenCalled());

    const lines = JSON.stringify([info.mock.calls, errors.mock.calls]);
    expect(lines).toContain('feedback-filed');
    expect(lines).toContain('Jira answered 400');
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

describe('feedback that has no ticket yet', () => {
  it('waits while Jira is down, and the daily job files it once', async () => {
    jira.mockResolvedValue(new Response(null, { status: 503 }));
    expect((await send(feedback)).status).toBe(204);
    await vi.waitFor(() => expect(errors).toHaveBeenCalled());
    expect(await saved()).toMatchObject([{ message, filed_at: null }]);

    jira.mockImplementation(async () => Response.json({ key: 'DEB-201' }, { status: 201 }));
    await runDailyJobs();
    await hasTicket();
    const callsSoFar = jira.mock.calls.length;
    await runDailyJobs();
    expect(jira).toHaveBeenCalledTimes(callsSoFar);
    expect(info.mock.calls.join()).toContain('"event":"feedback-retry","filed":1,"notFiled":0');
  });

  it('waits on a site that is not connected to Jira', async () => {
    await env.DB.exec(
      "INSERT INTO feedback (id, kind, message, sent_at) VALUES ('a', 'idea', 'Hi', '2029-01-01')",
    );
    const { JIRA_API_TOKEN: _token, ...unconnected } = env;
    await runDailyJobs(unconnected as typeof env);

    expect(jira).not.toHaveBeenCalled();
    expect(await saved()).toMatchObject([{ id: 'a', filed_at: null }]);
    expect(info.mock.calls.join()).toContain('"event":"feedback-retry","filed":0,"notFiled":1');
  });
});

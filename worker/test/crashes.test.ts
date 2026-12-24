import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { maxCountPerDay, maxCrashesPerDay } from '../src/crashStore.ts';

// The route is only there while the switch is on, and these tests are about what it does then. The
// Workers runtime has loaded the API already, with the switch off, so it has to load again.
vi.mock('../../shared/crashSwitch.ts', () => ({ collectsCrashes: true }));
vi.resetModules();
const { default: worker } = await import('../src/index.ts');

const site = 'https://debuggery.test';
const crash = {
  name: 'TypeError',
  message: 'x is not a function',
  place: 'index-iMhuVw8i.js:12:3456',
  page: '/learn',
  version: '508654d0a1b2',
};

let visitors = 0;
/** Each call comes from an address of its own, unless the test names one. */
const send = (body: unknown, headers: Record<string, string> = {}) =>
  worker.fetch(
    new Request(`${site}/api/crashes`, {
      method: 'POST',
      headers: { Origin: site, 'CF-Connecting-IP': `203.0.113.${(visitors += 1)}`, ...headers },
      body: JSON.stringify(body),
    }),
    env,
  );

const rows = async () =>
  (await env.DB.prepare('SELECT * FROM crashes ORDER BY day, message, page').all()).results;

let info: ReturnType<typeof vi.spyOn>;
let errors: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date('2027-01-05T23:59:00Z'), toFake: ['Date'] });
  await env.DB.prepare('DELETE FROM crashes').run();
  info = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('POST /api/crashes', () => {
  it('adds up each crash by day and page', async () => {
    expect((await send(crash)).status).toBe(204);
    await send(crash);
    await send({ ...crash, page: null });
    vi.setSystemTime(new Date('2027-01-06T00:01:00Z'));
    await send(crash);

    expect(await rows()).toEqual([
      { ...crash, page: '/', day: '2027-01-05', count: 1 },
      { ...crash, day: '2027-01-05', count: 2 },
      { ...crash, day: '2027-01-06', count: 1 },
    ]);
  });

  it('cleans the message again, and never logs any of it', async () => {
    const message = 'Unexpected token in "my own words"';
    await send({ ...crash, message }, { 'CF-Connecting-IP': '198.51.100.7' });

    expect(await rows()).toMatchObject([{ message: 'Unexpected token in …' }]);
    const lines = JSON.stringify([info.mock.calls, errors.mock.calls]);
    expect(lines).toContain('"status\\":204');
    expect(lines).not.toMatch(/token|own words|index-|\/learn|198\.51\.100\.7/);
  });

  it('turns down what isn’t a crash, and requests from another site', async () => {
    expect((await send({})).status).toBe(400);
    expect((await send({ ...crash, place: 'elsewhere' })).status).toBe(400);
    expect((await send(crash, { Origin: 'https://example.com' })).status).toBe(403);
    expect(await rows()).toEqual([]);
  });

  it('stops one address that keeps sending, and nobody else', async () => {
    const flooder = { 'CF-Connecting-IP': '198.51.100.8' };
    const statuses = [];
    for (let sent = 0; sent < 11; sent += 1) statuses.push((await send(crash, flooder)).status);

    expect(statuses.filter((status) => status === 204)).toHaveLength(10);
    expect(statuses.at(-1)).toBe(429);
    expect((await send(crash)).status).toBe(204);
  });

  it('drops new crashes once the day is full, and still counts the known ones', async () => {
    await env.DB.prepare(
      `WITH RECURSIVE numbers(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM numbers WHERE n < ?)
       INSERT INTO crashes (day, version, place, name, message, page)
       SELECT '2027-01-05', 'local', 'a.js:1:' || n, 'Error', '', '/' FROM numbers`,
    )
      .bind(maxCrashesPerDay)
      .run();
    await send(crash);
    await send({ version: 'local', place: 'a.js:1:7', name: 'Error', message: '', page: null });

    const saved = await rows();
    expect(saved).toHaveLength(maxCrashesPerDay);
    expect(saved.filter(({ count }) => count === 2)).toMatchObject([{ place: 'a.js:1:7' }]);
  });

  it('stops counting a crash that happens all day', async () => {
    await send(crash);
    await env.DB.prepare('UPDATE crashes SET count = ?').bind(maxCountPerDay).run();
    await send(crash);
    expect(await rows()).toMatchObject([{ count: maxCountPerDay }]);
  });
});

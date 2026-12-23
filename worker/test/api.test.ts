import { env, exports } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const call = (path: string, init?: RequestInit) =>
  exports.default.fetch(new Request(`https://debuggery.test${path}`, init));

let info: ReturnType<typeof vi.spyOn>;
let errors: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  info = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

const logged = (spy: typeof info) =>
  spy.mock.calls.map((args: unknown[]) => JSON.parse(String(args[0])));

describe('GET /api/health', () => {
  it('says which site answered and that its database works', async () => {
    const response = await call('/api/health');

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ site: 'dev', database: 'ok' });
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });

  it('fails without giving details away when the database was never migrated', async () => {
    await env.DB.exec('ALTER TABLE players RENAME TO players_away');
    try {
      const response = await call('/api/health');

      expect(response.status).toBe(500);
      expect(await response.json()).toEqual({ error: 'internal' });
      expect(logged(errors)).toMatchObject([
        { route: '/api/health', status: 500, error: expect.stringContaining('no such table') },
      ]);
    } finally {
      await env.DB.exec('ALTER TABLE players_away RENAME TO players');
    }
  });
});

describe('requests the API does not know', () => {
  it('answers 404 for an unknown address', async () => {
    const response = await call('/api/nothing-here');

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'not-found' });
  });

  it('answers 405 and names the allowed method when the method is wrong', async () => {
    const response = await call('/api/health', { method: 'POST' });

    expect(response.status).toBe(405);
    expect(response.headers.get('Allow')).toBe('GET');
  });
});

describe('request log', () => {
  it('writes one line, with the id the caller also gets', async () => {
    const response = await call('/api/health');

    expect(logged(info)).toEqual([
      {
        event: 'request',
        requestId: response.headers.get('X-Request-Id'),
        method: 'GET',
        route: '/api/health',
        status: 200,
        durationMs: expect.any(Number),
      },
    ]);
  });

  it('leaves out the address, which could hold a sign-in code', async () => {
    await call('/api/health?code=secret-code');
    await call('/api/secret-path');

    expect(JSON.stringify(info.mock.calls)).not.toContain('secret');
  });
});

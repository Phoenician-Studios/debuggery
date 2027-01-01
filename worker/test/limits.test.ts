import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Env } from '../src/env.ts';
import worker from '../src/index.ts';
import { startSession } from '../src/sessions.ts';
import { countingLimit } from './countingLimit.ts';

const site = 'https://debuggery.test';
const mirasAddress = '198.51.100.7';
const samsAddress = '198.51.100.8';
/** The page that someone signs in from, and the same page with the note that it didn't work. */
const lesson = '/lessons/java-arrays';
const lessonAfterFailing = '/lessons/java-arrays?sign-in=failed';

let info: ReturnType<typeof vi.spyOn>;
let errors: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  await env.DB.prepare('DELETE FROM players').run();
  info = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

interface Call {
  method?: string;
  headers?: Record<string, string>;
  body?: BodyInit;
}

/** Calls the API from an address, with some of what Cloudflare gives it replaced. */
function callFrom(address: string, changes: Partial<Env>) {
  return (path: string, init: Call = {}) =>
    worker.fetch(
      new Request(`${site}${path}`, {
        redirect: 'manual',
        ...init,
        headers: { Origin: site, 'CF-Connecting-IP': address, ...init.headers },
      }),
      { ...env, ...changes },
    );
}

/** Presses "Sign in with GitHub" on a lesson. */
const beginSignIn = (call: ReturnType<typeof callFrom>) =>
  call('/api/sign-in', { method: 'POST', body: new URLSearchParams({ page: lesson }) });

/** What GitHub sends back with the player: the cookie we set, and the state from the address. */
function githubSends(response: Response) {
  const state = new URL(response.headers.get('Location') ?? '').searchParams.get('state') ?? '';
  return { cookie: response.headers.get('Set-Cookie')?.split(';')[0] ?? '', state };
}

/** Signs a new player in, and returns the cookie their browser sends from then on. */
async function signUp(id: number): Promise<string> {
  const identity = { provider: 'github', id, username: `player-${id}` } as const;
  return `__Host-session=${await startSession(env.DB, identity, new Date())}`;
}

describe('one address that keeps calling', () => {
  it('is turned away on every route, and nobody else is', async () => {
    const limits = { API_LIMIT: countingLimit(2) };
    const mira = callFrom(mirasAddress, limits);
    expect((await mira('/api/session')).status).toBe(200);
    expect((await mira('/api/nothing-here')).status).toBe(404);

    for (const path of ['/api/session', '/api/health', '/api/nothing-here', '/api/admin']) {
      const response = await mira(path);
      expect(response.status).toBe(429);
      expect(await response.json()).toEqual({ error: 'too-many' });
    }
    expect((await callFrom(samsAddress, limits)('/api/session')).status).toBe(200);
  });
});

describe('one address that keeps signing in', () => {
  it('goes back to its page with the note that it didn’t work', async () => {
    const mira = callFrom(mirasAddress, { SIGN_IN_LIMIT: countingLimit(1) });
    expect((await beginSignIn(mira)).headers.get('Location')).toMatch(/^https:\/\/github\.com\//);

    const response = await beginSignIn(mira);
    expect(response.status).toBe(303);
    expect(response.headers.get('Location')).toBe(lessonAfterFailing);
  });

  it('doesn’t make us ask GitHub who it is', async () => {
    const github = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', github);
    const mira = callFrom(mirasAddress, { SIGN_IN_LIMIT: countingLimit(1) });
    const { cookie, state } = githubSends(await beginSignIn(mira));

    const response = await mira(`/api/sign-in/callback?code=good-code&state=${state}`, {
      headers: { Cookie: cookie },
    });
    expect(response.headers.get('Location')).toBe(lessonAfterFailing);
    expect(github).not.toHaveBeenCalled();
  });
});

describe('one account that keeps changing its data', () => {
  const save = (address: string, cookie: string, limits: Partial<Env>) =>
    callFrom(address, limits)('/api/account/profile', {
      method: 'POST',
      headers: { Cookie: cookie },
      body: JSON.stringify({ chosenName: 'Mira', avatar: 'rocket' }),
    });

  it('is turned away from every address, and other accounts aren’t', async () => {
    const limits = { ACCOUNT_LIMIT: countingLimit(1) };
    const mira = await signUp(1);
    const sam = await signUp(2);
    expect((await save(mirasAddress, mira, limits)).status).toBe(204);

    const response = await save(samsAddress, mira, limits);
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ error: 'too-many' });
    expect((await save(samsAddress, sam, limits)).status).toBe(204);
  });
});

it('never writes down who was turned away', async () => {
  const mira = callFrom(mirasAddress, {
    API_LIMIT: countingLimit(4),
    SIGN_IN_LIMIT: countingLimit(0),
    ACCOUNT_LIMIT: countingLimit(0),
  });
  const cookie = await signUp(90210);
  await beginSignIn(mira);
  await mira('/api/account/profile', { method: 'POST', headers: { Cookie: cookie } });
  await mira('/api/session?from=a-link');
  await mira('/api/no-such-thing');
  await mira('/api/no-such-thing');

  const lines = [...info.mock.calls, ...errors.mock.calls].flat().join('\n');
  expect(lines).toContain('One address signed in too often');
  expect(lines).toContain('One account sent too many requests');
  expect(lines).toContain('One address sent too many requests');
  for (const secret of [mirasAddress, '90210', 'a-link', 'no-such-thing']) {
    expect(lines).not.toContain(secret);
  }
});

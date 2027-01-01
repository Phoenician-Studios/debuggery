// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProgressUpdate } from '../../../shared/progress.ts';
import {
  addProgress,
  noProgress,
  readProgress,
  replaceProgress,
} from '../progress-sync/browserProgress.ts';
import { loadSyncRecord } from '../progress-sync/syncRecord.ts';
import { resetPlayerProgress } from '../settings/resetPlayerProgress.ts';
import { inMemoryStore, type ClearableStore, type KeyValueStore } from '../storage/store.ts';
import { mira } from '../test/mira.ts';
import { useAccount } from './useAccount.ts';

const catalog = { levels: ['a', 'b'], galaxies: ['java'], problems: ['p'] };

/** Answers the way the API does, for one player. */
function fakeSite({ isSignedIn = true } = {}) {
  const account = inMemoryStore();
  const site = {
    account,
    isSignedIn,
    isOnline: true,
    resetCount: 0,
    lastResetId: 'first',
    signedUpAt: '2026-12-01',
    standing: 'active',
    calls: [] as string[],
    fetch: async (path: string, init?: RequestInit) => {
      site.calls.push(path);
      if (!site.isOnline) throw new Error('offline');
      if (path === '/progress-catalog.json') return Response.json(catalog);
      if (path === '/api/session') {
        const player = site.isSignedIn ? { ...mira, signedUpAt: site.signedUpAt } : null;
        return Response.json({ signInWith: ['github'], player });
      }
      if (!site.isSignedIn) return new Response('', { status: 401 });
      if (path === '/api/sign-out' || path === '/api/account/delete') {
        site.isSignedIn = false;
        return new Response(null, { status: 204 });
      }
      if (path === '/api/progress/reset') {
        site.resetCount += 1;
        site.lastResetId = (JSON.parse(String(init?.body)) as { resetId: string }).resetId;
        replaceProgress(account, noProgress);
      } else {
        const { lastResetId, ...progress } = JSON.parse(String(init?.body)) as ProgressUpdate;
        if (lastResetId === null || lastResetId === site.lastResetId) {
          addProgress(account, progress);
        }
      }
      return Response.json({
        ...readProgress(account),
        playerId: 42,
        lastResetId: site.lastResetId,
        standing: site.standing,
      });
    },
  };
  vi.stubGlobal('fetch', site.fetch);
  return site;
}

const solve = (store: KeyValueStore, levelId: string, score: number) =>
  addProgress(store, { ...noProgress, bestScores: { [levelId]: score } });

let store: ClearableStore;

beforeEach(() => {
  store = inMemoryStore();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function openGame() {
  const { result } = renderHook(() => useAccount(store));
  await waitFor(() => expect(result.current.saveStatus).toBe('saved'));
  return result;
}

describe('useAccount', () => {
  it('loads saved progress when the game opens, and says the store changed', async () => {
    const site = fakeSite();
    solve(site.account, 'a', 80);
    const game = await openGame();

    expect(readProgress(store).bestScores).toEqual({ a: 80 });
    expect(game.current.storeVersion).toBe(1);
  });

  it('sends nothing for someone who is not signed in', async () => {
    const site = fakeSite({ isSignedIn: false });
    const { result } = renderHook(() => useAccount(store));
    await waitFor(() => expect(result.current.session).not.toBeNull());
    act(() => {
      result.current.save();
      result.current.reset();
    });

    expect(site.calls).toEqual(['/api/session']);
  });

  it('saves again for something solved while a save was on its way', async () => {
    const site = fakeSite();
    const game = await openGame();
    solve(store, 'a', 60);
    act(() => game.current.save());
    solve(store, 'b', 70);
    act(() => game.current.save());

    await waitFor(() => expect(readProgress(site.account).bestScores).toEqual({ a: 60, b: 70 }));
  });

  it.each([
    [
      'our own API, about the page’s address',
      () => Response.json({ error: 'wrong-origin' }, { status: 403 }),
    ],
    [
      'something in between, with a page of its own',
      () => new Response('<h1>Hi</h1>', { status: 403 }),
    ],
  ])('doesn’t take a refusal for a block when it comes from %s', async (_, refuse) => {
    const site = fakeSite();
    const game = await openGame();
    vi.stubGlobal('fetch', async (path: string, init?: RequestInit) =>
      path === '/api/progress' ? refuse() : site.fetch(path, init),
    );
    act(() => game.current.save());

    await waitFor(() => expect(game.current.saveStatus).toBe('waiting'));
    expect(game.current.session?.player?.standing).toBe('active');
  });

  it('hears with the next save that the account has become read-only, and that it’s lifted', async () => {
    const site = fakeSite();
    const game = await openGame();
    site.standing = 'read-only';
    act(() => game.current.save());
    await waitFor(() => expect(game.current.saveStatus).toBe('limited'));
    expect(game.current.session?.player?.standing).toBe('read-only');

    site.standing = 'active';
    act(() => game.current.save());
    await waitFor(() => expect(game.current.saveStatus).toBe('saved'));
    expect(game.current.session?.player?.standing).toBe('active');
  });

  it('catches up when the connection comes back', async () => {
    const site = fakeSite();
    const game = await openGame();
    site.isOnline = false;
    solve(store, 'a', 60);
    act(() => game.current.save());
    await waitFor(() => expect(game.current.saveStatus).toBe('waiting'));

    site.isOnline = true;
    act(() => void window.dispatchEvent(new Event('online')));
    await waitFor(() => expect(readProgress(site.account).bestScores).toEqual({ a: 60 }));
    expect(game.current.saveStatus).toBe('saved');
  });

  it('remembers who is signed in when the connection comes back before the API does', async () => {
    const site = fakeSite();
    const game = await openGame();
    site.isOnline = false;
    await act(async () => void window.dispatchEvent(new Event('online')));

    expect(site.calls.at(-1)).toBe('/api/session');
    expect(game.current.session?.player?.username).toBe(mira.username);
  });

  it('clears the account too when the player resets', async () => {
    const site = fakeSite();
    solve(site.account, 'a', 80);
    const game = await openGame();
    resetPlayerProgress(store);
    act(() => game.current.reset());

    await waitFor(() => expect(site.resetCount).toBe(1));
    expect(readProgress(site.account)).toEqual(noProgress);
  });

  it('clears the account once it can be reached, when the player resets without a connection', async () => {
    const site = fakeSite();
    solve(site.account, 'a', 80);
    await openGame();
    cleanup();

    // The next visit doesn't know who is signed in, so only the last sync's record can tell.
    site.isOnline = false;
    const { result } = renderHook(() => useAccount(store));
    resetPlayerProgress(store);
    act(() => result.current.reset());
    site.isOnline = true;
    act(() => void window.dispatchEvent(new Event('online')));

    await waitFor(() => expect(result.current.saveStatus).toBe('saved'));
    expect(readProgress(site.account)).toEqual(noProgress);
    expect(readProgress(store)).toEqual(noProgress);
  });

  it('clears the account when the player resets before the first sync gets going', async () => {
    const site = fakeSite();
    solve(site.account, 'a', 80);
    const { result } = renderHook(() => useAccount(store));
    const answer = site.fetch;
    let sendCatalog: () => void = () => undefined;
    const catalogHeld = new Promise<void>((resolve) => (sendCatalog = resolve));
    vi.stubGlobal('fetch', async (path: string, init?: RequestInit) => {
      if (path === '/progress-catalog.json') await catalogHeld;
      return answer(path, init);
    });
    await waitFor(() => expect(result.current.session).not.toBeNull());
    act(() => result.current.reset());
    sendCatalog();

    await waitFor(() => expect(result.current.saveStatus).toBe('saved'));
    expect(readProgress(site.account)).toEqual(noProgress);
    expect(readProgress(store)).toEqual(noProgress);
  });

  it('notices when another tab changes progress, but not a draft', async () => {
    fakeSite();
    const game = await openGame();
    const before = game.current.storeVersion;
    const changeInOtherTab = (key: string) =>
      act(() => void window.dispatchEvent(new StorageEvent('storage', { key })));

    changeInOtherTab('debuggery.problems.draft.p');
    expect(game.current.storeVersion).toBe(before);
    changeInOtherTab('debuggery.bug-hunt.best-scores');
    expect(game.current.storeVersion).toBe(before + 1);
  });

  it('leaves the account alone when the player resets after signing out', async () => {
    const site = fakeSite();
    solve(site.account, 'a', 80);
    const game = await openGame();
    await act(async () => void (await game.current.signOut()));
    resetPlayerProgress(store);
    act(() => game.current.reset());

    expect(game.current.session?.player).toBeNull();
    expect(loadSyncRecord(store)).toMatchObject({ isSignedIn: false, pendingResetId: null });
  });

  it('signs the player out and keeps this browser’s progress when they delete their account', async () => {
    const site = fakeSite();
    solve(store, 'a', 80);
    const game = await openGame();
    await act(async () => void (await game.current.deleteAccount()));

    expect(site.calls.at(-1)).toBe('/api/account/delete');
    expect(game.current.session?.player).toBeNull();
    expect(readProgress(store).bestScores).toEqual({ a: 80 });

    // Signing up again makes a new account, with an id of its own.
    site.isSignedIn = true;
    site.lastResetId = 'second';
    site.signedUpAt = '2026-12-02';
    replaceProgress(site.account, noProgress);
    act(() => void window.dispatchEvent(new Event('online')));
    await waitFor(() => expect(readProgress(site.account).bestScores).toEqual({ a: 80 }));
  });

  it('shows the player as signed out once their session has ended', async () => {
    const site = fakeSite();
    const game = await openGame();
    site.isSignedIn = false;
    act(() => game.current.save());

    await waitFor(() => expect(game.current.session?.player).toBeNull());
  });
});

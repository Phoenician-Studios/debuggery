// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { inMemoryStore } from '../storage/store.ts';
import { countedPlays } from '../test/countedPlays.ts';
import { countSolve, countStart } from './countPlay.ts';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('counting plays', () => {
  it('counts a start and a solve once each, however often they happen', () => {
    const plays = countedPlays();
    const store = inMemoryStore();
    for (const count of [countStart, countStart, countSolve, countSolve, countStart]) {
      count(store, 'pagination-gap');
    }
    countStart(store, 'price-filter');
    expect(plays).toEqual([
      { item: 'pagination-gap', event: 'start' },
      { item: 'pagination-gap', event: 'solve' },
      { item: 'price-filter', event: 'start' },
    ]);
  });

  it('sends the start with a solve when it was missed', () => {
    const plays = countedPlays();
    countSolve(inMemoryStore(), 'pagination-gap');
    expect(plays.map(({ event }) => event)).toEqual(['start', 'solve']);
  });

  it('lets the account of whoever is signed in keep it, and survives the page being closed', () => {
    const fetch = vi.fn(() => Promise.resolve(new Response(null, { status: 204 })));
    vi.stubGlobal('fetch', fetch);
    countStart(inMemoryStore(), 'pagination-gap');
    expect(fetch).toHaveBeenCalledWith(
      '/api/plays',
      expect.objectContaining({ method: 'POST', credentials: 'same-origin', keepalive: true }),
    );
  });

  it('says nothing when the request is blocked, and doesn’t try again', async () => {
    const fetch = vi.fn(() => Promise.reject(new TypeError('Failed to fetch')));
    vi.stubGlobal('fetch', fetch);
    const store = inMemoryStore();
    countStart(store, 'pagination-gap');
    await Promise.resolve();
    countStart(store, 'pagination-gap');
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('doesn’t count automated browsers', () => {
    const plays = countedPlays();
    vi.stubGlobal('navigator', { webdriver: true });
    countSolve(inMemoryStore(), 'pagination-gap');
    expect(plays).toEqual([]);
  });
});

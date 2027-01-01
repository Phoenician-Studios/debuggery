import { beforeEach, describe, expect, it } from 'vitest';
import type { Progress, SavedProgress } from '../../../shared/progress.ts';
import { resetPlayerProgress } from '../settings/resetPlayerProgress.ts';
import { inMemoryStore, type ClearableStore, type KeyValueStore } from '../storage/store.ts';
import { addProgress, noProgress, readProgress, replaceProgress } from './browserProgress.ts';
import type { ProgressApi } from './progressApi.ts';
import { syncProgress } from './syncProgress.ts';
import { loadSyncRecord, updateSyncRecord } from './syncRecord.ts';

const playerId = 42;
const player = { id: playerId, signedUpAt: '2026-12-01' };

/** An account that follows the API's rules, for any number of browsers to share. */
function fakeAccount() {
  const store = inMemoryStore();
  let lastResetId = 'first';
  const resets = new Set<string>();
  const saved = (): SavedProgress => ({ ...readProgress(store), playerId, lastResetId });
  const api: ProgressApi = {
    catalog: async () => ({ levels: ['a', 'b'], galaxies: ['java'], problems: ['p'] }),
    sync: async ({ lastResetId: seen, ...progress }) => {
      if (seen === null || seen === lastResetId) addProgress(store, progress);
      return { ...saved(), standing: 'active' };
    },
    reset: async (resetId) => {
      if (!resets.has(resetId)) {
        resets.add(resetId);
        lastResetId = resetId;
        replaceProgress(store, noProgress);
      }
      return saved();
    },
  };
  return { api, saved, countResets: () => resets.size };
}

const browserWith = (progress: Partial<Progress>): ClearableStore => {
  const store = inMemoryStore();
  replaceProgress(store, { ...noProgress, ...progress });
  return store;
};

/** What the reset button does while the player is signed in. */
function resetIn(store: ClearableStore) {
  resetPlayerProgress(store);
  updateSyncRecord(store, { pendingResetId: crypto.randomUUID() });
}

let account: ReturnType<typeof fakeAccount>;
const sync = (store: KeyValueStore, api = account.api) => syncProgress(store, api, player);

beforeEach(() => {
  account = fakeAccount();
});

describe('syncProgress', () => {
  it('brings two browsers to the same progress, keeping the best of both', async () => {
    const phone = browserWith({ bestScores: { a: 90, b: 40 }, solvedProblems: ['p'] });
    const laptop = browserWith({
      bestScores: { a: 55, b: 70 },
      openedGalaxies: ['java'],
    });
    await sync(phone);
    await sync(laptop);
    await sync(phone);

    const best = {
      bestScores: { a: 90, b: 70 },
      openedGalaxies: ['java'],
      solvedProblems: ['p'],
    };
    expect(readProgress(laptop)).toEqual(best);
    expect(readProgress(phone)).toEqual(best);
  });

  it('clears a browser that missed a reset, and keeps its old scores out', async () => {
    const phone = browserWith({ bestScores: { a: 90 }, openedGalaxies: ['java'] });
    const laptop = browserWith({});
    await sync(phone);
    await sync(laptop);

    resetIn(laptop);
    await sync(laptop);
    await sync(phone);

    expect(readProgress(phone)).toEqual(noProgress);
    expect(account.countResets()).toBe(1);
    expect(account.saved()).toMatchObject(noProgress);
  });

  it('sends a reset made offline before anything solved after it', async () => {
    const store = browserWith({ bestScores: { a: 90 } });
    await sync(store);
    resetIn(store);
    addProgress(store, { ...noProgress, bestScores: { b: 30 } });
    await sync(store);

    expect(account.saved().bestScores).toEqual({ b: 30 });
    expect(loadSyncRecord(store)).toMatchObject({
      lastResetId: account.saved().lastResetId,
      pendingResetId: null,
    });
  });

  it.each([
    ['the first sync', false],
    ['a later sync', true],
  ])('keeps a reset that happens during %s', async (_, hasSynced) => {
    const store = browserWith({ bestScores: { a: 90 } });
    if (hasSynced) await sync(store);
    let hasReset = false;
    await sync(store, {
      ...account.api,
      sync: async (update) => {
        const answer = await account.api.sync(update);
        if (!hasReset) resetIn(store);
        hasReset = true;
        return answer;
      },
    });

    expect(readProgress(store)).toEqual(noProgress);
    expect(account.saved().bestScores).toEqual({});
  });

  it('keeps what another device did after a reset whose answer was lost', async () => {
    const [phone, laptop] = [browserWith({ bestScores: { a: 90 } }), browserWith({})];
    await sync(phone);
    resetIn(phone);
    const lostAnswer: ProgressApi = {
      ...account.api,
      reset: async (resetId) => {
        await account.api.reset(resetId);
        throw new Error('offline');
      },
    };
    await expect(sync(phone, lostAnswer)).rejects.toThrow('offline');
    addProgress(laptop, { ...noProgress, bestScores: { b: 70 } });
    await sync(laptop);
    await sync(phone);

    expect(account.countResets()).toBe(1);
    expect(account.saved().bestScores).toEqual({ b: 70 });
    expect(readProgress(phone).bestScores).toEqual({ b: 70 });
  });

  it('stays out of the way when another device has reset since its own answer was lost', async () => {
    const [phone, laptop] = [browserWith({ bestScores: { a: 90 } }), browserWith({})];
    await sync(phone);
    await sync(laptop);
    resetIn(phone);
    const lostAnswer: ProgressApi = {
      ...account.api,
      reset: async (resetId) => {
        await account.api.reset(resetId);
        throw new Error('offline');
      },
    };
    await expect(sync(phone, lostAnswer)).rejects.toThrow('offline');
    addProgress(phone, { ...noProgress, bestScores: { a: 30 } });
    resetIn(laptop);
    addProgress(laptop, { ...noProgress, bestScores: { b: 70 } });
    await sync(laptop);
    await sync(phone);

    expect(account.countResets()).toBe(2);
    expect(account.saved().bestScores).toEqual({ b: 70 });
    expect(readProgress(phone).bestScores).toEqual({ b: 70 });
  });

  it('sends a second reset made while the first was on its way', async () => {
    const store = browserWith({ bestScores: { a: 90 } });
    await sync(store);
    resetIn(store);
    let isFirst = true;
    await sync(store, {
      ...account.api,
      reset: async (resetId) => {
        const answer = await account.api.reset(resetId);
        if (isFirst) resetIn(store);
        isFirst = false;
        return answer;
      },
    });

    expect(account.countResets()).toBe(2);
    expect(loadSyncRecord(store)).toMatchObject({
      lastResetId: account.saved().lastResetId,
      pendingResetId: null,
    });
  });

  it('ignores an answer from before another tab’s reset', async () => {
    const store = browserWith({ bestScores: { a: 90 } });
    await sync(store);
    let isFirst = true;
    const slowTab: ProgressApi = {
      ...account.api,
      sync: async (update) => {
        const answer = await account.api.sync(update);
        if (isFirst) {
          isFirst = false;
          resetIn(store);
          await sync(store);
        }
        return answer;
      },
    };
    await sync(store, slowTab);

    expect(readProgress(store)).toEqual(noProgress);
    expect(account.countResets()).toBe(1);
    expect(account.saved()).toMatchObject(noProgress);
  });

  it('finishes when the browser cannot store what it did', async () => {
    const store = browserWith({ bestScores: { a: 90 } });
    resetIn(store);
    const readOnly: KeyValueStore = {
      getItem: (key) => store.getItem(key),
      setItem: () => {
        throw new DOMException('Full', 'QuotaExceededError');
      },
    };
    await sync(readOnly);
    expect(account.saved().playerId).toBe(playerId);
  });

  it('leaves a new player’s account alone when the last one had a reset waiting', async () => {
    const store = browserWith({});
    await syncProgress(store, account.api, { ...player, id: 7 });
    resetIn(store);
    await sync(store);

    expect(account.countResets()).toBe(0);
    expect(loadSyncRecord(store)).toMatchObject({ playerId, pendingResetId: null });
  });

  it('drops what it knew of an account the player has deleted and made again', async () => {
    const store = browserWith({ bestScores: { a: 90 } });
    await sync(store);
    addProgress(store, { ...noProgress, bestScores: { b: 20 } });
    updateSyncRecord(store, { pendingResetId: crypto.randomUUID() });

    account = fakeAccount();
    await account.api.reset('the new account’s own id');
    await sync(browserWith({ bestScores: { b: 70 } }));
    const signedUpAgain = { ...player, signedUpAt: '2026-12-02' };
    await syncProgress(store, account.api, signedUpAgain);

    expect(account.saved().bestScores).toEqual({ b: 70 });
    expect(readProgress(store).bestScores).toEqual({ b: 70 });
    expect(loadSyncRecord(store)).toMatchObject({
      signedUpAt: '2026-12-02',
      pendingResetId: null,
    });
  });

  it('leaves out what the API would refuse, without deleting it here', async () => {
    const bestScores = { a: 90, removed: 80, b: 120 };
    const store = browserWith({ bestScores });
    await sync(store);

    expect(account.saved().bestScores).toEqual({ a: 90 });
    expect(readProgress(store).bestScores).toEqual(bestScores);
  });

  it('changes nothing when the account cannot be reached', async () => {
    const store = browserWith({ bestScores: { a: 90 } });
    const offline = async () => Promise.reject(new Error('offline'));
    await expect(sync(store, { ...account.api, sync: offline })).rejects.toThrow('offline');

    expect(readProgress(store).bestScores).toEqual({ a: 90 });
    await sync(store);
    expect(account.saved().bestScores).toEqual({ a: 90 });
  });
});

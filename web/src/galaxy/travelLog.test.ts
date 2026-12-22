import { describe, expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { loadTravelLog, persistTravelLog, withUnlocked } from './travelLog.ts';

const emptyLog = { unlockedIds: [], isAdmin: false };

describe('travel log', () => {
  it('comes back as it was saved', () => {
    const store = inMemoryStore();
    const log = { unlockedIds: ['java'], isAdmin: true };
    persistTravelLog(store, log);
    expect(loadTravelLog(store)).toEqual(log);
  });

  it.each([null, 'not json', '{"unlockedIds":"java"}'])('starts fresh from %j', (saved) => {
    expect(loadTravelLog({ getItem: () => saved, setItem: () => undefined })).toEqual(emptyLog);
  });

  it('survives storage that refuses to save', () => {
    const fullStore = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(() => persistTravelLog(fullStore, emptyLog)).not.toThrow();
  });

  it('adds each galaxy once', () => {
    const log = withUnlocked(withUnlocked(emptyLog, ['java']), ['java', 'python']);
    expect(log.unlockedIds).toEqual(['java', 'python']);
  });
});

import { describe, expect, it } from 'vitest';
import { inMemoryStore } from '../../bug-hunt/progress.ts';
import { firstDesign } from './design.ts';
import { loadSession, saveSession } from './savedSession.ts';
import { newSession, type Session } from './session.ts';

const key = 'debuggery.blueprints.ticket-sale';

const played: Session = {
  design: { ...firstDesign, servers: 4, holdMinutes: 9 },
  estimate: { peak: 200, perServer: 60 },
  guess: 'nothing',
  comparedWith: 1,
  runs: [
    {
      number: 1,
      design: firstDesign,
      night: 'opening',
      guess: 'database',
      result: { targets: [{ id: 'sells', isMet: false, actual: 915 }], answeredWithin: 10 },
    },
  ],
};

describe('the saved session', () => {
  it('is new when nothing was saved', () => {
    expect(loadSession(inMemoryStore())).toEqual(newSession);
  });

  it('comes back as it was', () => {
    const store = inMemoryStore();
    saveSession(store, played);
    expect(loadSession(store)).toEqual(played);
  });

  it('keeps a session from before there were estimates', () => {
    const store = inMemoryStore();
    // JSON leaves out what's undefined.
    store.setItem(key, JSON.stringify({ ...played, estimate: undefined, modelVersion: 1 }));
    expect(loadSession(store)).toEqual({ ...played, estimate: null });
  });

  it.each([
    ['broken text', '{'],
    ['another version of the simulation', JSON.stringify({ ...played, modelVersion: 0 })],
    [
      'a design nobody can make',
      JSON.stringify({ ...played, modelVersion: 1, design: { ...firstDesign, servers: 5000 } }),
    ],
  ])('starts anew after %s', (_name, text) => {
    const store = inMemoryStore();
    store.setItem(key, text);
    expect(loadSession(store)).toEqual(newSession);
  });

  it('goes on without storage', () => {
    const blocked = {
      ...inMemoryStore(),
      setItem: () => {
        throw new Error('full');
      },
    };
    expect(() => saveSession(blocked, played)).not.toThrow();
  });
});

import { describe, expect, it } from 'vitest';
import { inMemoryStore } from '../../bug-hunt/progress.ts';
import { ticketSaleFormat as format } from '../ticket-sale/sessionFormat.ts';
import type { Estimate } from '../ticket-sale/estimate.ts';
import { loadSession, saveSession } from './savedSession.ts';
import { newSession } from './session.ts';

const { firstDesign, modelVersion } = format;
const key = 'debuggery.blueprints.ticket-sale';
const fresh = newSession(firstDesign);

const played: ReturnType<typeof loadSession<typeof firstDesign, Estimate>> = {
  design: { ...firstDesign, servers: 4, holdMinutes: 9 },
  estimate: { peak: 200, perServer: 60 },
  guess: 'nothing',
  comparedWith: 1,
  runs: [
    {
      number: 1,
      design: firstDesign,
      rush: 'first',
      guess: 'database',
      result: { targets: [{ id: 'sells', isMet: false, actual: 915 }], answeredWithin: 10 },
    },
  ],
};

describe('the saved session', () => {
  it('is new when nothing was saved', () => {
    expect(loadSession(inMemoryStore(), format)).toEqual(fresh);
  });

  it('comes back as it was', () => {
    const store = inMemoryStore();
    saveSession(store, format, played);
    expect(loadSession(store, format)).toEqual(played);
  });

  it.each([
    ['broken text', '{'],
    ['another version of the simulation', JSON.stringify({ ...played, modelVersion: 0 })],
    [
      'a design nobody can make',
      JSON.stringify({ ...played, modelVersion, design: { ...firstDesign, servers: 5000 } }),
    ],
  ])('starts anew after %s', (_name, text) => {
    const store = inMemoryStore();
    store.setItem(key, text);
    expect(loadSession(store, format)).toEqual(fresh);
  });

  it('goes on without storage', () => {
    const blocked = {
      ...inMemoryStore(),
      setItem: () => {
        throw new Error('full');
      },
    };
    expect(() => saveSession(blocked, format, played)).not.toThrow();
  });
});

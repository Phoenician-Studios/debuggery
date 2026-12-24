import { describe, expect, it } from 'vitest';
import { chartGalaxies } from './chart.ts';
import { chartedGalaxies } from './galaxies.ts';
import { nextStop } from './nextStop.ts';

const chart = chartGalaxies(chartedGalaxies, [
  { id: 'dates', language: 'javascript', topics: ['dates'] },
  { id: 'sorting', language: 'javascript', topics: ['sorting'] },
  { id: 'forgotten-await', language: 'javascript', topics: ['promises'] },
  { id: 'spring', language: 'java', topics: [] },
]);

describe('nextStop', () => {
  it('starts at the first unlit star', () => {
    expect(nextStop(chart, {})).toMatchObject({ level: { id: 'dates' } });
    expect(nextStop(chart, { dates: 50 })).toMatchObject({
      level: { id: 'sorting' },
    });
  });

  it('prefers the constellation the player is in, then its galaxy', () => {
    const inPitfalls = nextStop(chart, { sorting: 80 }, 'sorting');
    expect(inPitfalls).toMatchObject({ kind: 'star', level: { id: 'dates' } });
    const pitfallsDone = nextStop(chart, { dates: 80, sorting: 80 }, 'sorting');
    expect(pitfallsDone).toMatchObject({ kind: 'star', level: { id: 'forgotten-await' } });
  });

  it('points to the next galaxy once this one is done', () => {
    const scores = { dates: 80, sorting: 80, 'forgotten-await': 80 };
    expect(nextStop(chart, scores, 'dates')).toMatchObject({
      kind: 'galaxy',
      galaxy: { id: 'java' },
      finished: { id: 'javascript' },
    });
    expect(nextStop(chart, { ...scores, spring: 80 }, 'dates')).toBeNull();
  });

  it('never suggests the Level being played', () => {
    const scores = { dates: 80, sorting: 80, spring: 80 };
    expect(nextStop(chart, scores, 'forgotten-await')).toBeNull();
  });
});

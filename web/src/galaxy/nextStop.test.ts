import { describe, expect, it } from 'vitest';
import { required } from '../test/required.ts';
import { chartGalaxies } from './chart.ts';
import { chartedGalaxies, findChartedGalaxy } from './galaxies.ts';
import { nextStop } from './nextStop.ts';

const chart = chartGalaxies(chartedGalaxies, [
  { id: 'dates', language: 'javascript', topics: ['dates'] },
  { id: 'sorting', language: 'javascript', topics: ['sorting'] },
  { id: 'forgotten-await', language: 'javascript', topics: ['promises'] },
  { id: 'spring', language: 'java', topics: [] },
]);
const javascript = required(findChartedGalaxy('javascript'), 'the JavaScript galaxy');
const java = required(findChartedGalaxy('java'), 'the Java galaxy');

describe('nextStop', () => {
  it('starts at the first unlit star', () => {
    expect(nextStop(chart, [javascript], {})).toMatchObject({ level: { id: 'dates' } });
    expect(nextStop(chart, [javascript], { dates: 50 })).toMatchObject({
      level: { id: 'sorting' },
    });
  });

  it('prefers the constellation the player is in, then its galaxy', () => {
    const inPitfalls = nextStop(chart, [javascript], { sorting: 80 }, 'sorting');
    expect(inPitfalls).toMatchObject({ kind: 'star', level: { id: 'dates' } });
    const pitfallsDone = nextStop(chart, [javascript], { dates: 80, sorting: 80 }, 'sorting');
    expect(pitfallsDone).toMatchObject({ kind: 'star', level: { id: 'forgotten-await' } });
  });

  it('points to the next open galaxy once this one is done', () => {
    const scores = { dates: 80, sorting: 80, 'forgotten-await': 80 };
    expect(nextStop(chart, [javascript, java], scores, 'dates')).toMatchObject({
      kind: 'galaxy',
      galaxy: { id: 'java' },
    });
    expect(nextStop(chart, [javascript], scores, 'dates')).toBeNull();
  });

  it('never suggests the Level being played', () => {
    const scores = { dates: 80, sorting: 80 };
    expect(nextStop(chart, [javascript], scores, 'forgotten-await')).toBeNull();
  });
});

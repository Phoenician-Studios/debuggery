import { describe, expect, it } from 'vitest';
import { firstDesign, type Design } from './design.ts';
import { openingNight } from './evening.ts';
import { simulate } from './simulate.ts';
import { checkTargets } from './targets.ts';
import { findWeakSpots, type WeakSpotId } from './weakSpots.ts';

const solid: Design = {
  servers: 4,
  database: 'small',
  mapAgeSeconds: 2,
  claim: 'save-if-free',
  holdMinutes: 9,
  letInPerMinute: 400,
};

function weakSpotsOf(design: Design) {
  const outcome = simulate(design, openingNight);
  return findWeakSpots(outcome, checkTargets(design, outcome));
}

describe('findWeakSpots', () => {
  it('finds nothing in a design that works', () => {
    expect(weakSpotsOf(solid)).toEqual([]);
  });

  it('lists what broke in the order it broke', () => {
    const spots = weakSpotsOf(firstDesign);
    expect(spots.map(({ id }) => id)).toEqual(['servers', 'claims']);
    expect(spots[0]?.at).toBeLessThan(60);
  });

  it('blames the database once there are enough servers', () => {
    expect(weakSpotsOf({ ...firstDesign, servers: 12 })[0]?.id).toBe('database');
  });

  it.each<[WeakSpotId, Partial<Design>]>([
    ['servers', { servers: 1 }],
    ['database', { letInPerMinute: null, servers: 8, mapAgeSeconds: 0 }],
    ['claims', { claim: 'check-then-save' }],
    ['claim line', { claim: 'one-at-a-time' }],
    ['hold time', { holdMinutes: 6 }],
    ['hold time', { holdMinutes: null }],
    ['waiting room', { letInPerMinute: 60 }],
  ])('blames the %s for %o', (id, change) => {
    expect(weakSpotsOf({ ...solid, ...change }).map((spot) => spot.id)).toEqual([id]);
  });
});

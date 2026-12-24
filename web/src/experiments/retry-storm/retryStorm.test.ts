import { describe, expect, it } from 'vitest';
import { hopsFor } from './retryStorm.ts';

describe('hopsFor', () => {
  it('multiplies the tries of every service', () => {
    const hops = hopsFor({ services: 3, tries: 3, retriers: 'every service' });
    expect(hops).toEqual([
      { from: 'page', to: 'orders', tries: 3, calls: 3 },
      { from: 'orders', to: 'stock', tries: 3, calls: 9 },
      { from: 'stock', to: 'the database', tries: 3, calls: 27 },
    ]);
  });

  it('adds nothing on the way when only the last service retries', () => {
    const hops = hopsFor({ services: 3, tries: 3, retriers: 'last service' });
    expect(hops.map(({ calls }) => calls)).toEqual([1, 1, 3]);
  });

  it.each([
    [1, 5, 5],
    [4, 5, 625],
    [4, 1, 1],
  ])('ends with the right number for %i services and %i tries', (services, tries, calls) => {
    expect(hopsFor({ services, tries, retriers: 'every service' }).at(-1)?.calls).toBe(calls);
  });
});

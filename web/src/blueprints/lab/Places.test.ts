import { describe, expect, it } from 'vitest';
import { litPlaces } from './Places.tsx';

describe('litPlaces', () => {
  it.each([
    ['nothing when idle', 6, 0, 0],
    ['one when barely used', 6, 0.01, 1],
    ['half', 40, 0.5, 20],
    ['all when full', 6, 1, 6],
  ])('lights %s', (_, count, busy, lit) => {
    expect(litPlaces(count, busy)).toBe(lit);
  });
});

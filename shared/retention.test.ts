import { expect, it } from 'vitest';
import { keptUntil } from './retention.ts';

it('keeps things for 90 days, over the end of a year', () => {
  expect(keptUntil('2026-12-26T15:30:00.000Z').toISOString()).toBe('2027-03-26T15:30:00.000Z');
});

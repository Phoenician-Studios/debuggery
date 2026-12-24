import { describe, expect, it } from 'vitest';
import { hallDots } from './Hall.tsx';

describe('hallDots', () => {
  const free = (sold: number, held: number) =>
    hallDots(sold, held).filter((state) => state === 'free');

  it('starts with every seat free', () => {
    expect(free(0, 0)).toHaveLength(150);
  });

  it('puts sold seats first, then held ones', () => {
    expect(hallDots(10, 20).slice(0, 4)).toEqual(['sold', 'held', 'held', 'free']);
  });

  it('has nothing free once the hall is full', () => {
    expect(free(1400, 100)).toEqual([]);
  });
});

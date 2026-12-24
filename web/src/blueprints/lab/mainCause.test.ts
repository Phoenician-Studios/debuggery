import { describe, expect, it } from 'vitest';
import { mainCause } from './mainCause.ts';

const sample = (at: number, poorRequests: number, cause: string) => ({
  at,
  requests: 100,
  poorRequests,
  cause,
});
const causeOf = (samples: ReturnType<typeof sample>[]) => mainCause(samples, ({ cause }) => cause);

describe('mainCause', () => {
  it('finds nothing when only a few answers were slow', () => {
    expect(causeOf([sample(10, 5, 'database')])).toBeUndefined();
    expect(causeOf([])).toBeUndefined();
  });

  it('says when the slowness set in', () => {
    const samples = [sample(10, 0, 'a'), sample(20, 6, 'a'), sample(30, 90, 'a')];
    expect(causeOf(samples)).toEqual({ id: 'a', at: 20 });
  });

  it('names what spoiled the most requests, not what came first', () => {
    const samples = [
      sample(10, 20, 'database'),
      sample(20, 60, 'one link'),
      sample(30, 60, 'one link'),
    ];
    expect(causeOf(samples)).toEqual({ id: 'one link', at: 20 });
  });
});

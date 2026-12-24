import { describe, expect, it } from 'vitest';
import { describeBusiest } from './describeArrivals.ts';

const none = { answered: 0, turnedAway: 0 };

describe('describeBusiest', () => {
  it('names the moments with calls in the order they came', () => {
    const bars = [none, { answered: 100, turnedAway: 0 }, none, { answered: 40, turnedAway: 1060 }];
    expect(describeBusiest(bars, 2)).toBe(
      'The busiest: between 0.5 and 1 s, 100 answered and 0 turned away; between 1.5 and 2 s, 40 answered and 1,060 turned away.',
    );
  });

  it('leaves out the quieter ones when there are many', () => {
    const bars = [1, 9, 8, 7, 6, 5].map((answered) => ({ answered, turnedAway: 0 }));
    const words = describeBusiest(bars, 6);
    expect(words).not.toContain('between 0 and');
    expect(words.match(/ s, /g)).toHaveLength(5);
  });

  it('has nothing to say without calls', () => {
    expect(describeBusiest([none, none], 10)).toBe('');
  });
});

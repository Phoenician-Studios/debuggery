/** Nobody means more than this, and it keeps typos out of the saved session. */
export const highestEstimate = 1_000_000;

export type Closeness = 'close' | 'too low' | 'too high';

/** Within a factor of two is close. A rough number is there to pick a size, not to be right. */
export function closeness(estimate: number, answer: number): Closeness {
  if (estimate * 2 < answer) return 'too low';
  if (estimate > answer * 2) return 'too high';
  return 'close';
}

const verdicts: Record<Closeness, string> = {
  close: 'Close enough to plan with.',
  'too low': 'That’s less than half of what the sum gives.',
  'too high': 'That’s more than twice what the sum gives.',
};

export function verdictOn(estimate: number, answer: number): string {
  return verdicts[closeness(estimate, answer)];
}

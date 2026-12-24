/** What happened to the calls of one moment. */
export interface Arrivals {
  answered: number;
  turnedAway: number;
}

/** More than these would be a list to sit through, and they already show the pattern. */
const momentsToName = 5;

/**
 * The busiest bars in words, for someone who can't see them. A bar covers a stretch of time and
 * shows the busiest moment in it. Empty without any calls.
 */
export function describeBusiest(bars: readonly Arrivals[], seconds: number): string {
  const time = (bar: number) => Number(((bar * seconds) / bars.length).toFixed(1));
  const busiest = bars
    .map(({ answered, turnedAway }, bar) => ({
      bar,
      answered,
      turnedAway,
      calls: answered + turnedAway,
    }))
    .filter(({ calls }) => calls > 0)
    .toSorted((a, b) => b.calls - a.calls)
    .slice(0, momentsToName)
    .toSorted((a, b) => a.bar - b.bar);
  if (busiest.length === 0) return '';
  const moments = busiest.map(
    ({ bar, answered, turnedAway }) =>
      `between ${time(bar)} and ${time(bar + 1)} s, ${count(answered)} answered and ${count(turnedAway)} turned away`,
  );
  return `The busiest: ${moments.join('; ')}.`;
}

const count = (calls: number) => calls.toLocaleString('en-US');

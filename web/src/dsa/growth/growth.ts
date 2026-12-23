/** One of the usual costs: how many steps it takes for an input of n. */
export interface Growth {
  id: string;
  name: string;
  /** What has that cost, for a reader who doesn't know the name yet. */
  example: string;
  /** The logarithm of the number of steps, because the number itself can have 300,000 digits. */
  log10Steps: (n: number) => number;
}

export const growths: readonly Growth[] = [
  { id: 'constant', name: 'O(1)', example: 'Read one item', log10Steps: () => 0 },
  {
    id: 'logarithmic',
    name: 'O(log n)',
    example: 'Binary search',
    log10Steps: (n) => Math.log10(Math.log2(n)),
  },
  { id: 'linear', name: 'O(n)', example: 'Look at every item', log10Steps: (n) => Math.log10(n) },
  {
    id: 'linearithmic',
    name: 'O(n log n)',
    example: 'Sort',
    log10Steps: (n) => Math.log10(n * Math.log2(n)),
  },
  {
    id: 'quadratic',
    name: 'O(n²)',
    example: 'Compare every pair',
    log10Steps: (n) => 2 * Math.log10(n),
  },
  {
    id: 'exponential',
    name: 'O(2ⁿ)',
    example: 'Try every combination',
    log10Steps: (n) => n * Math.log10(2),
  },
];

/** The input sizes the reader can pick. Even steps on a slider cover ten items and a million. */
export const inputSizes: readonly number[] = [
  5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10_000, 100_000, 1_000_000,
];

const wholeNumber = new Intl.NumberFormat('en');

/** "1,024", "about 5 billion", or how long the number is once it has no everyday name. */
export function describeSteps(log10Steps: number): string {
  if (log10Steps >= 15) {
    return `a number with ${wholeNumber.format(Math.floor(log10Steps) + 1)} digits`;
  }
  const steps = Math.round(10 ** log10Steps);
  if (steps < 1_000_000) return wholeNumber.format(steps);
  const [size, name] =
    steps >= 1e12 ? [1e12, 'trillion'] : steps >= 1e9 ? [1e9, 'billion'] : [1e6, 'million'];
  return `${wholeNumber.format(Number((steps / size).toPrecision(3)))} ${name}`;
}

/** What a simple loop manages on an ordinary laptop, roughly. */
const log10StepsPerSecond = 8;

const timeUnits: readonly { name: string; seconds: number }[] = [
  { name: 'year', seconds: 31_557_600 },
  { name: 'day', seconds: 86_400 },
  { name: 'hour', seconds: 3600 },
  { name: 'minute', seconds: 60 },
  { name: 'second', seconds: 1 },
  { name: 'ms', seconds: 0.001 },
];

/** How long that many steps take, in the largest unit that fits. */
export function describeTime(log10Steps: number): string {
  const log10Seconds = log10Steps - log10StepsPerSecond;
  // 14 billion years, the age of the universe.
  if (log10Seconds > 17.6) return 'longer than the universe has existed';
  const seconds = 10 ** log10Seconds;
  const unit = timeUnits.find((candidate) => seconds >= candidate.seconds);
  if (!unit) return '< 1 ms';
  // The speed is a rough guess, so more than two digits would promise too much.
  const amount = Number((seconds / unit.seconds).toPrecision(2));
  if (amount >= 1_000_000) return `${describeSteps(Math.log10(amount))} years`;
  const isPlural = amount !== 1 && unit.name !== 'ms';
  return `${wholeNumber.format(amount)} ${unit.name}${isPlural ? 's' : ''}`;
}

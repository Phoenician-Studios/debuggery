import { seededRandom } from '../../random.ts';

/** How long a client waits before it tries again. */
export type Wait = 'same' | 'growing' | 'jitter';

export interface WaitSettings {
  clients: number;
  /** How many calls the service can answer in a tenth of a second. It turns the rest away. */
  answersPerTick: number;
  wait: Wait;
}

export const limits = {
  clients: { min: 100, max: 5000 },
  answersPerTick: { min: 10, max: 500 },
};

export const ticksPerSecond = 10;
/** After this many seconds, the ones who are left count as never answered. */
export const longestSeconds = 120;
const longestWaitSeconds = 8;

/** What happened in one tenth of a second. */
export interface Tick {
  answered: number;
  turnedAway: number;
}

/**
 * Every client loses its connection at the same moment, and comes back when its wait is over.
 * Returns each tick from there until the last client has an answer.
 */
export function playWaits({ clients, answersPerTick, wait }: WaitSettings): Tick[] {
  const random = seededRandom(1);
  /** How often each client that arrives in a tick has failed so far. */
  const arrivals = new Map<number, number[]>();
  const comeBack = (tick: number, failures: number) => {
    const at = tick + ticksToWait(wait, failures, random);
    const others = arrivals.get(at);
    if (others) others.push(failures);
    else arrivals.set(at, [failures]);
  };
  for (let client = 0; client < clients; client += 1) comeBack(0, 1);

  const ticks: Tick[] = [];
  let unanswered = clients;
  for (let tick = 1; unanswered > 0 && tick <= longestSeconds * ticksPerSecond; tick += 1) {
    const arriving = arrivals.get(tick) ?? [];
    const answered = Math.min(arriving.length, answersPerTick);
    unanswered -= answered;
    for (const failures of arriving.slice(answered)) comeBack(tick, failures + 1);
    ticks.push({ answered, turnedAway: arriving.length - answered });
  }
  return ticks;
}

function ticksToWait(wait: Wait, failures: number, random: () => number): number {
  if (wait === 'same') return ticksPerSecond;
  const longest = Math.min(longestWaitSeconds, 2 ** (failures - 1)) * ticksPerSecond;
  return wait === 'growing' ? longest : Math.floor(random() * longest) + 1;
}

export interface Summary {
  /** When the last client got its answer. */
  seconds: number;
  calls: number;
  turnedAway: number;
  /** Clients that still had no answer at the end. */
  unanswered: number;
}

export function summarize(ticks: readonly Tick[], clients: number): Summary {
  const answered = sum(ticks.map((tick) => tick.answered));
  const turnedAway = sum(ticks.map((tick) => tick.turnedAway));
  return {
    seconds: ticks.length / ticksPerSecond,
    calls: answered + turnedAway,
    turnedAway,
    unanswered: clients - answered,
  };
}

/** Lengths for the chart, in seconds. Each one splits into the same number of bars. */
const chartLengths = [10, 20, 30, 60, longestSeconds];
export const barCount = 100;

export interface Bars {
  seconds: number;
  /** The busiest tick in the time that each bar covers. */
  busiest: Tick[];
}

export function barsFor(ticks: readonly Tick[]): Bars {
  const seconds =
    chartLengths.find((length) => length * ticksPerSecond >= ticks.length) ?? longestSeconds;
  const ticksPerBar = (seconds * ticksPerSecond) / barCount;
  const busiest = Array.from({ length: barCount }, (_, bar) =>
    ticks
      .slice(bar * ticksPerBar, (bar + 1) * ticksPerBar)
      .reduce((most, tick) => (callsIn(tick) > callsIn(most) ? tick : most), {
        answered: 0,
        turnedAway: 0,
      }),
  );
  return { seconds, busiest };
}

export const callsIn = ({ answered, turnedAway }: Tick) => answered + turnedAway;

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

/** Who tries again after a failure: every service on the way, or only the one next to the database. */
export type Retriers = 'every service' | 'last service';

export interface RetrySettings {
  services: number;
  /** How often a service that retries calls the next one before it gives up. */
  tries: number;
  retriers: Retriers;
}

export const limits = { services: { min: 1, max: 4 }, tries: { min: 1, max: 5 } };

const chain = ['page', 'orders', 'stock', 'warehouse'] as const;

export interface Hop {
  from: string;
  to: string;
  /** Calls that one service makes for each one it gets. */
  tries: number;
  /** Calls that go from one to the other for a single visitor. */
  calls: number;
}

/** The calls between each pair of services when one visitor comes and the database keeps failing. */
export function hopsFor({ services, tries, retriers }: RetrySettings): Hop[] {
  const names = chain.slice(0, services);
  let calls = 1;
  return names.map((from, index) => {
    const isLast = index === names.length - 1;
    const triesHere = isLast || retriers === 'every service' ? tries : 1;
    calls *= triesHere;
    return { from, to: names[index + 1] ?? 'the database', tries: triesHere, calls };
  });
}

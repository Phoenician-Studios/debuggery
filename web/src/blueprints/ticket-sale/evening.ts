import { seededRandom } from '../../random.ts';

export const seatCount = 1500;

/** A crowd that shows up together. Most come early, and the rest trickle in. */
interface Crowd {
  atMinute: number;
  people: number;
  /** Half of them are there after this many minutes. */
  halfWithinMinutes: number;
}

export interface Evening {
  seed: number;
  crowds: Crowd[];
  /** One server stops at this minute and doesn't come back. */
  serverStopsAtMinute: number | null;
}

/** The evening the player designs for, and can run as often as they like. */
export const openingNight: Evening = {
  seed: 2026,
  crowds: [{ atMinute: 0, people: 20_000, halfWithinMinutes: 1.5 }],
  serverStopsAtMinute: null,
};

/** The evening a design has to survive after it meets every target on the first one. */
export const secondNight: Evening = {
  seed: 41,
  crowds: [
    { atMinute: 0, people: 14_000, halfWithinMinutes: 1.5 },
    { atMinute: 6, people: 8_000, halfWithinMinutes: 1 },
  ],
  serverStopsAtMinute: 3,
};

export interface Customer {
  index: number;
  /** Seconds after the doors open. */
  arrivesAt: number;
  /** Seconds spent looking at the map before picking a seat. */
  picksAfter: number;
  /** Seconds between getting a seat and paying for it. */
  paysAfter: number;
  /** Closes the page without paying, and tells nobody. */
  walksAway: boolean;
  /** Looks again later when every seat is taken or held, in case one comes free. */
  isPatient: boolean;
  /** Their own luck, so changing a design never changes who they are. */
  random: () => number;
}

export const slowestPaymentMinutes = 7.5;

export function customersOf({ seed, crowds }: Evening): Customer[] {
  const random = seededRandom(seed);
  const customers = crowds.flatMap(({ atMinute, people, halfWithinMinutes }) =>
    Array.from({ length: people }, () => {
      const minutesLate = -Math.log2(1 - random()) * halfWithinMinutes;
      return {
        arrivesAt: (atMinute + minutesLate) * 60,
        picksAfter: 8 + random() * 32,
        paysAfter: Math.min(slowestPaymentMinutes, 1 - Math.log(1 - random()) * 1.6) * 60,
        walksAway: random() < 0.25,
        isPatient: random() < 0.15,
        random: seededRandom(Math.floor(random() * 2 ** 32)),
      };
    }),
  );
  return customers
    .sort((a, b) => a.arrivesAt - b.arrivesAt)
    .map((customer, index) => ({ index, ...customer }));
}

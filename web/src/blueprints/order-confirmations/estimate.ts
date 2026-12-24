import { weekday } from './afternoon.ts';
import type { Design } from './design.ts';
import type { Sample } from './simulate.ts';
import { requestsPerServer, servers, timings } from './timings.ts';

/** What the player worked out before running anything. */
export interface Estimate {
  /** A second. */
  orders: number;
  /** Checkouts in progress at once when the mail provider is slow and each waits for it. */
  places: number;
  /** Workers that are busy at once on a normal day. */
  workers: number;
}

const ordersADay = 216_000;
const busyHours = 6;
const busySeconds = busyHours * 3600;
const orders = Math.round(ordersADay / busySeconds);
/** Everything a checkout does, apart from the email. */
const checkoutSeconds = timings.serverWork + timings.saveOrder + timings.makeInvoice;
const jobSeconds = timings.makeInvoice + timings.sendEmail;

/** The same sums the page shows. */
export const sums = {
  ordersADay,
  busyHours,
  busySeconds,
  orders,
  checkoutSeconds: checkoutSeconds + weekday.slowMail.seconds,
  places: Math.round(orders * (checkoutSeconds + weekday.slowMail.seconds)),
  placesThereAre: servers * requestsPerServer,
  jobSeconds,
  workers: orders * jobSeconds,
};

export interface MeasuredLoad {
  /** The most orders in a second. */
  orders: number;
  /** The most places on the servers in use at once. */
  places: number;
  /** The most workers busy at once. */
  workers: number;
}

/** What one afternoon shows for the same numbers. */
export function measureLoad(samples: readonly Sample[], design: Design): MeasuredLoad {
  let [before, orders, places, workers] = [0, 0, 0, 0];
  for (const sample of samples) {
    orders = Math.max(orders, sample.requests / (sample.at - before));
    before = sample.at;
    places = Math.max(places, sample.serversBusy * sums.placesThereAre);
    workers = Math.max(workers, sample.workersBusy * design.workers);
  }
  return { orders, places, workers };
}

/** Why the afternoon's numbers aren't the sum's, in a sentence each. */
export function whyTheyDiffer(design: Design, { places }: MeasuredLoad): string[] {
  if (design.beforeAnswer === 'everything') {
    return [
      places > sums.placesThereAre * 0.9
        ? 'The servers ran out of places, so the rest of the checkouts waited outside.'
        : 'Checkouts waited for the mail provider, and kept their places while they did.',
      'Nothing goes on the queue in this design, so the workers had no jobs.',
    ];
  }
  return [
    'Checkouts don’t wait for the email in this design, so they need few places.',
    'After a slow spell there’s a line of jobs, and then every worker is busy, however many there are.',
  ];
}

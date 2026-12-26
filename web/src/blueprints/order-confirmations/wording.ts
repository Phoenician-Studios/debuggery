import { count, percent } from '../lab/format.ts';
import type { NumberWording, PromiseWording, WeakSpotWording } from '../lab/lab.ts';
import type { Design } from './design.ts';
import {
  budget,
  confirmedWithinSeconds,
  mostPoorCheckouts,
  type NumberId,
  type PromiseId,
} from './targets.ts';
import { timings, triesBeforeSetAside } from './timings.ts';
import type { WeakSpotId } from './weakSpots.ts';

/** The targets about what must never happen. */
export const promises: readonly (PromiseWording & { id: PromiseId })[] = [
  {
    id: 'stock',
    goal: 'No plant is sold that isn’t in stock',
    actual: (plants) => (plants === 1 ? '1 plant too many' : `${count(plants)} plants too many`),
  },
  {
    id: 'none-lost',
    goal: 'Every order gets its confirmation, or is set aside for a person',
    actual: (orders) => (orders === 1 ? '1 order without' : `${count(orders)} orders without`),
  },
  {
    id: 'no-extras',
    goal: 'Nobody gets a confirmation twice, or without an order',
    actual: (emails) => (emails === 1 ? '1 wrong email' : `${count(emails)} wrong emails`),
  },
];

/** The targets with a number to reach, or to stay under. */
export const numbers: readonly (NumberWording & { id: NumberId })[] = [
  {
    id: 'checkout',
    name: `Checkouts failed or over ${timings.quickAnswer} s`,
    goal: `Target: ${percent(mostPoorCheckouts)} or less`,
    actual: percent,
    short: (share) => `${percent(share)} slow or failed`,
  },
  {
    id: 'confirmation',
    name: '95 of 100 confirmations within',
    goal: `Target: ${confirmedWithinSeconds} s or less`,
    actual: (seconds) => `${count(seconds)} s`,
    short: (seconds) => `confirmed in ${count(seconds)} s`,
  },
  {
    id: 'budget',
    name: 'Cost of the afternoon',
    goal: `Target: $${budget} or less`,
    actual: (dollars) => `$${count(dollars)}`,
    short: (dollars) => `$${count(dollars)}`,
  },
];

export const weakSpots: readonly (WeakSpotWording & { id: WeakSpotId })[] = [
  {
    id: 'mail provider',
    name: 'Checkouts that hang',
    term: 'a cascading failure',
    finding:
      'The mail provider became slow. Every checkout waited for it and kept a place on a server, until the servers had no places left. A problem at another company stopped the shop from selling.',
    lesson: { id: 'system-queues', name: 'message queues' },
  },
  {
    id: 'stock',
    name: 'Plants that aren’t there',
    term: 'overselling',
    finding:
      'The shop said yes to orders while the stock it looked at was out of date. Compare the two numbers in the stock table.',
    lesson: { id: 'db-lost-updates', name: 'lost updates' },
  },
  {
    id: 'handover',
    name: 'Orders and emails that don’t match',
    term: 'the dual-write problem',
    finding:
      'The order went to the database and its job to the queue, and only one of the two arrived. Look for lines about the queue in the logs, and for orders that weren’t saved.',
    lesson: { id: 'system-two-systems', name: 'updating two systems' },
  },
  {
    id: 'workers',
    name: 'Confirmations that come later and later',
    term: 'consumer lag',
    finding:
      'Jobs came in faster than the workers finished them, so each new one waited longer than the one before.',
    lesson: { id: 'math-queues', name: 'queueing theory' },
  },
  {
    id: 'dropped jobs',
    name: 'Emails that fail once',
    term: 'at-most-once delivery',
    finding:
      'An email or a worker failed, and nobody tried again. The customer never hears about their order, and neither do you.',
    lesson: { id: 'system-queues', name: 'message queues' },
  },
  {
    id: 'repeats',
    name: 'Customers who get two emails',
    term: 'duplicate delivery',
    finding:
      'A worker sent an email and stopped before it could say so. The queue delivered the job again, and another worker sent the email a second time.',
    lesson: { id: 'system-idempotency', name: 'idempotency' },
  },
  {
    id: 'broken job',
    name: 'Jobs that can never work',
    term: 'a poison message',
    finding:
      'A few orders have an invoice that can’t be made. Their jobs failed, came back and failed again, and kept the workers from everything else.',
    lesson: { id: 'system-queues', name: 'message queues' },
  },
];

export const beforeAnswerWording: Record<Design['beforeAnswer'], string> = {
  everything: 'Save the order, reserve the stock, make the invoice and send the email',
  'order-and-stock': 'Save the order and reserve the stock. The email goes on the queue',
  'order-only': 'Save the order. The stock and the email go on the queue',
};

export const handoverWording: Record<Design['handover'], string> = {
  'send-first': 'Send the job, then save the order',
  'save-first': 'Save the order, then send the job',
  outbox: 'Save the job in the same transaction as the order. A program sends saved jobs on',
  sweep: 'Save the order, then send the job, and keep looking for orders without a confirmation',
};

export const acknowledgeWording: Record<Design['acknowledge'], string> = {
  before: 'As soon as it gets the job',
  after: 'When the job is done',
};

export const failureWording: Record<Design['onFailure'], string> = {
  drop: 'Leave it',
  'at-once': 'Put it back at the front of the queue, until it works',
  'set-aside': `Try again after 1, 2, 4 and 8 seconds. After ${triesBeforeSetAside} tries, set it aside for a person`,
};

export const repeatWording: Record<Design['onRepeat'], string> = {
  nothing: 'Send the email',
  check: 'Look up whether the shop recorded this confirmation as sent, and skip it if so',
  key: 'Give the mail provider the order number as a key. It sends one email for each key',
};

const short = {
  beforeAnswer: {
    everything: 'everything in the checkout',
    'order-and-stock': 'order and stock first',
    'order-only': 'only the order first',
  },
  handover: {
    'send-first': 'job sent, then saved',
    'save-first': 'saved, then job sent',
    outbox: 'job saved with the order',
    sweep: 'looks for missed orders',
  },
  acknowledge: { before: 'acknowledged first', after: 'acknowledged when done' },
  onFailure: { drop: 'no second try', 'at-once': 'back to the front', 'set-aside': '5 tries' },
  onRepeat: { nothing: 'repeats sent', check: 'repeats looked up', key: 'key for repeats' },
} as const;

/** The decisions in one line, for telling runs apart. */
export function designWording(design: Design): string {
  const { beforeAnswer, handover, workers, acknowledge, onFailure, onRepeat } = design;
  // Nothing goes on the queue, so the other decisions make no difference.
  if (beforeAnswer === 'everything') return short.beforeAnswer.everything;
  return [
    short.beforeAnswer[beforeAnswer],
    short.handover[handover],
    workers === 1 ? '1 worker' : `${workers} workers`,
    short.acknowledge[acknowledge],
    short.onFailure[onFailure],
    short.onRepeat[onRepeat],
  ].join(' · ');
}

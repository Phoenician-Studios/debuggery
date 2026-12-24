import { costOf, type Design } from './design.ts';
import type { Outcome } from './simulate.ts';

export const budget = 300;
export const seatsToSell = 1350;
export const sellWithinMinutes = 30;
export const mostPoorRequests = 0.01;

/** What must never happen, however busy it gets. */
export const promiseIds = ['one-ticket-per-seat', 'keeps-paid-seats'] as const;
export type PromiseId = (typeof promiseIds)[number];
/** What can be measured, and has a number to reach or to stay under. */
export const numberIds = ['sells', 'answers', 'budget'] as const;
export type NumberId = (typeof numberIds)[number];
export const targetIds = [...promiseIds, ...numberIds] as const;
export type TargetId = (typeof targetIds)[number];

export interface TargetResult {
  id: TargetId;
  isMet: boolean;
  /** What the design managed, in the target's own unit. */
  actual: number;
}

export function seatsSoldTwice({ seats }: Outcome): number[] {
  return Array.from({ length: seats.count }, (_, seat) => seat).filter(
    (seat) => seats.ticketsFor(seat).length > 1,
  );
}

export function checkTargets(design: Design, outcome: Outcome): TargetResult[] {
  const soldTwice = seatsSoldTwice(outcome).length;
  const poorShare = outcome.requests === 0 ? 0 : outcome.poorRequests / outcome.requests;
  const soldInTime =
    outcome.samples.findLast(({ at }) => at <= sellWithinMinutes * 60)?.seatsSold ?? 0;
  const cost = costOf(design);
  return [
    { id: 'one-ticket-per-seat', actual: soldTwice, isMet: soldTwice === 0 },
    {
      id: 'keeps-paid-seats',
      actual: outcome.paidForLostSeat,
      isMet: outcome.paidForLostSeat === 0,
    },
    { id: 'answers', actual: poorShare, isMet: poorShare <= mostPoorRequests },
    { id: 'sells', actual: soldInTime, isMet: soldInTime >= seatsToSell },
    { id: 'budget', actual: cost, isMet: cost <= budget },
  ];
}

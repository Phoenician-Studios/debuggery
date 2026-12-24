import type { TargetResult } from '../lab/report.ts';
import { costOf, type Design } from './design.ts';
import type { Outcome } from './simulate.ts';

export const budget = 180;
export const mostPoorCheckouts = 0.01;
export const confirmedWithinSeconds = 90;

/** What must never happen, however busy it gets. */
export const promiseIds = ['stock', 'none-lost', 'no-extras'] as const;
export type PromiseId = (typeof promiseIds)[number];
/** What can be measured, and has a number to reach or to stay under. */
export const numberIds = ['checkout', 'confirmation', 'budget'] as const;
export type NumberId = (typeof numberIds)[number];
export const targetIds = [...promiseIds, ...numberIds] as const;
export type TargetId = (typeof targetIds)[number];

export function checkTargets(
  design: Design,
  { oversold, lost, wrongEmails, requests, poorRequests, confirmedWithin }: Outcome,
): (TargetResult & { id: TargetId })[] {
  const poorShare = requests === 0 ? 0 : poorRequests / requests;
  const cost = costOf(design);
  return [
    { id: 'stock', actual: oversold, isMet: oversold === 0 },
    { id: 'none-lost', actual: lost.length, isMet: lost.length === 0 },
    { id: 'no-extras', actual: wrongEmails, isMet: wrongEmails === 0 },
    { id: 'checkout', actual: poorShare, isMet: poorShare <= mostPoorCheckouts },
    {
      id: 'confirmation',
      actual: confirmedWithin,
      isMet: confirmedWithin <= confirmedWithinSeconds,
    },
    { id: 'budget', actual: cost, isMet: cost <= budget },
  ];
}

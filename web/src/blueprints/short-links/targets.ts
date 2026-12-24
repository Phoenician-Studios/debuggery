import type { TargetResult } from '../lab/report.ts';
import { guessesThatOpen } from './codes.ts';
import { costOf, type Design } from './design.ts';
import type { Outcome } from './simulate.ts';

export const budget = 240;
export const longestCode = 6;
export const mostPoorRequests = 0.01;
/** Of the stranger's thousand. */
export const mostGuessesThatOpen = 10;
export const takenDownWithinSeconds = 120;

/** What must never happen, however busy it gets. */
export const promiseIds = ['keeps-links', 'hard-to-guess', 'takes-down'] as const;
export type PromiseId = (typeof promiseIds)[number];
/** What can be measured, and has a number to reach or to stay under. */
export const numberIds = ['answers', 'code-length', 'budget'] as const;
export type NumberId = (typeof numberIds)[number];
export const targetIds = [...promiseIds, ...numberIds] as const;
export type TargetId = (typeof targetIds)[number];

/** The longest that a taken-down link kept sending people on, in seconds. */
export function longestAfterTakedown({ takenDown }: Outcome): number {
  return Math.max(
    0,
    ...takenDown.map(({ at, lastSentAt }) => (lastSentAt === null ? 0 : lastSentAt - at)),
  );
}

export function checkTargets(
  design: Design,
  outcome: Outcome,
): (TargetResult & { id: TargetId })[] {
  const lost = outcome.replaced.length + outcome.notSaved;
  const guessed = guessesThatOpen(design);
  const keptWorkingFor = longestAfterTakedown(outcome);
  const poorShare = outcome.requests === 0 ? 0 : outcome.poorRequests / outcome.requests;
  const cost = costOf(design);
  return [
    { id: 'keeps-links', actual: lost, isMet: lost === 0 },
    { id: 'hard-to-guess', actual: guessed, isMet: guessed <= mostGuessesThatOpen },
    {
      id: 'takes-down',
      actual: keptWorkingFor,
      isMet: keptWorkingFor <= takenDownWithinSeconds,
    },
    { id: 'answers', actual: poorShare, isMet: poorShare <= mostPoorRequests },
    { id: 'code-length', actual: design.codeLength, isMet: design.codeLength <= longestCode },
    { id: 'budget', actual: cost, isMet: cost <= budget },
  ];
}

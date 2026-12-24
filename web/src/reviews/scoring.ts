import type { Assessment } from './assessment.ts';
import type { Decision, PlayerComment } from './draft.ts';

/** Sending a review always earns something. */
export const minimumScore = 10;

export const reviewPoints = {
  /** Shared by everything worth more than a nit. */
  forProblems: 80,
  forDecision: 20,
  /** What's left of a problem's points when the player saw it and called it something else. */
  shareForOtherKind: 0.75,
} as const;

/** What a comment costs when it isn't about a problem. Without this, commenting everywhere wins. */
export const commentCosts = {
  /** A matter of taste holds nobody up. */
  taste: 2,
  other: 5,
} as const;

/** What a sent review is worth, from 10 to 100. */
export function scoreReview(
  { points, decoys, unplanned, rightDecision }: Assessment,
  decision: Decision,
): number {
  const scored = points.filter(({ point }) => point.severity !== 'nit');
  const found = scored.reduce((sum, { outcome }) => sum + shareOf(outcome), 0);
  const forProblems = reviewPoints.forProblems * (scored.length === 0 ? 1 : found / scored.length);
  const forDecision = decision === rightDecision ? reviewPoints.forDecision : 0;
  const beside = [...unplanned, ...decoys.flatMap(({ comments }) => comments)];
  const costs = beside.reduce((sum, comment) => sum + costOf(comment), 0);
  return Math.max(minimumScore, Math.round(forProblems + forDecision - costs));
}

function shareOf(outcome: Assessment['points'][number]['outcome']): number {
  if (outcome === 'missed') return 0;
  return outcome === 'found' ? 1 : reviewPoints.shareForOtherKind;
}

function costOf({ kind }: PlayerComment): number {
  return kind === 'taste' ? commentCosts.taste : commentCosts.other;
}

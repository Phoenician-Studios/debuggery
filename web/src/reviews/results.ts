import type { AssessedPoint, Assessment } from './assessment.ts';
import { kindNames } from './commentKinds.ts';
import type { Decision, PlayerComment } from './draft.ts';

/** One line on how the review went. Nits are left out, because nobody has to mention them. */
export function describeFound({ points }: Pick<Assessment, 'points'>): string {
  const problems = points.filter(({ point }) => point.severity !== 'nit');
  const found = problems.filter(({ outcome }) => outcome !== 'missed').length;
  if (problems.length === 0) return 'This pull request had no problems to find';
  if (problems.length === 1 && found === 0) return 'There was one problem to find';
  if (found === problems.length) {
    return problems.length === 1 ? 'You found the problem' : `You found all ${found} problems`;
  }
  if (found === 0) return `There were ${problems.length} problems to find`;
  return `You found ${found} of the ${problems.length} problems`;
}

export function describeDecision(
  { points, rightDecision }: Pick<Assessment, 'points' | 'rightDecision'>,
  decision: Decision,
): string {
  const blocking = points.filter(({ point }) => point.severity === 'blocking').length;
  const reason =
    rightDecision === 'approve'
      ? 'nothing in it has to change before the merge'
      : `${blocking} ${blocking === 1 ? 'thing has' : 'things have'} to change before the merge`;
  const yours = decision === 'approve' ? 'You approved it' : 'You requested changes';
  if (decision === rightDecision) return `${yours}, and so would we: ${reason}.`;
  const ours = rightDecision === 'approve' ? 'approve it' : 'request changes';
  return `${yours}. We’d ${ours}: ${reason}.`;
}

/** What we make of one of the player's comments. */
export function answerTo(comment: PlayerComment, { points, decoys }: Assessment): string {
  const about = points.find(({ comments }) => comments.includes(comment));
  if (about) return describeMatch(comment, about);
  if (decoys.some(({ comments }) => comments.includes(comment))) {
    return 'Worth a second look, but this one is right.';
  }
  return 'We didn’t plan for this one. It may well be a fair point.';
}

/** Whether a comment names a planted problem and calls it what it is. */
export function isRightComment(comment: PlayerComment, { points }: Assessment): boolean {
  return points.some(
    ({ point, comments }) => comments.includes(comment) && comment.kind === point.kind,
  );
}

function describeMatch({ kind }: PlayerComment, { point }: AssessedPoint): string {
  if (kind === point.kind) return `You found it: ${point.title}.`;
  return `You saw it, and we’d call it ${kindNames[point.kind].name.toLowerCase()}: ${point.title}.`;
}

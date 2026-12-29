import type { Decoy, ReviewPoint, ReviewRecording } from '../catalog/reviewRecording.ts';
import { isSameLine, type LineRef } from '../line-hunt/line.ts';
import type { Decision, Draft, PlayerComment } from './draft.ts';

export interface AssessedPoint {
  point: ReviewPoint;
  comments: readonly PlayerComment[];
  /**
   * `other-kind` means the player saw it and called it something else. `skipped` is a nit they
   * didn't mention, which is fine.
   */
  outcome: 'found' | 'other-kind' | 'missed' | 'skipped';
}

export interface AssessedDecoy {
  decoy: Decoy;
  comments: readonly PlayerComment[];
}

/** The player's review next to a senior reviewer's. */
export interface Assessment {
  points: readonly AssessedPoint[];
  decoys: readonly AssessedDecoy[];
  /** Comments we have no answer to. They may well be fair. */
  unplanned: readonly PlayerComment[];
  rightDecision: Decision;
}

type Review = Pick<ReviewRecording, 'points' | 'decoys'>;

/** One problem that blocks is enough to ask for changes. */
export function rightDecisionFor({ points }: Pick<Review, 'points'>): Decision {
  return points.some(({ severity }) => severity === 'blocking') ? 'request-changes' : 'approve';
}

export function assess(review: Review, { comments }: Pick<Draft, 'comments'>): Assessment {
  const matches = comments.map((comment) => ({ comment, ...matchOf(comment, review) }));
  const commentsOn = (item: ReviewPoint | Decoy) =>
    matches.flatMap(({ comment, point, decoy }) =>
      point === item || decoy === item ? [comment] : [],
    );
  return {
    points: review.points.map((point) => {
      const own = commentsOn(point);
      return { point, comments: own, outcome: outcomeOf(point, own) };
    }),
    decoys: review.decoys.map((decoy) => ({ decoy, comments: commentsOn(decoy) })),
    unplanned: matches.flatMap(({ comment, point, decoy }) => (point || decoy ? [] : [comment])),
    rightDecision: rightDecisionFor(review),
  };
}

function outcomeOf(
  { kind, severity }: ReviewPoint,
  comments: readonly PlayerComment[],
): AssessedPoint['outcome'] {
  if (comments.length === 0) return severity === 'nit' ? 'skipped' : 'missed';
  return comments.some((comment) => comment.kind === kind) ? 'found' : 'other-kind';
}

interface Match {
  point?: ReviewPoint | undefined;
  decoy?: Decoy | undefined;
}

/**
 * What a comment is about. Two problems can share a line, so the kind decides between them. The
 * line counts for more than the file, and a problem for more than something that only looks wrong.
 * A nit doesn't: whoever suspects a real problem there gets the answer to that.
 */
function matchOf({ line, kind }: PlayerComment, { points, decoys }: Review): Match {
  const here = points.filter(({ lines }) => includesLine(lines, line));
  const point =
    here.find((each) => each.kind === kind) ??
    here.find(({ severity }) => severity !== 'nit') ??
    points.find((each) => each.kind === kind && each.anywhereIn === line.file);
  if (point) return { point };
  const decoy = decoys.find(({ lines }) => includesLine(lines, line));
  return decoy ? { decoy } : { point: here[0] };
}

function includesLine(lines: readonly LineRef[], line: LineRef): boolean {
  return lines.some((each) => isSameLine(each, line));
}

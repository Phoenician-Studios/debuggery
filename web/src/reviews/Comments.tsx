import { severityAbout, kindNames } from './commentKinds.ts';
import type { AssessedDecoy, AssessedPoint } from './assessment.ts';
import type { PlayerComment } from './draft.ts';

interface YourCommentProps {
  comment: PlayerComment;
  /** What we make of it, once the review is sent. */
  answer?: string;
  /** Whether it's about a real problem, and the right kind. */
  isRight?: boolean;
  onRemove?: () => void;
}

/** What the player wrote about a line. */
export function YourComment({ comment, answer, isRight = false, onRemove }: YourCommentProps) {
  return (
    <div className="review-comment" data-from="you" data-outcome={isRight ? 'found' : undefined}>
      <p className="review-comment__from">
        <strong>Your comment</strong> · {kindNames[comment.kind].name}
      </p>
      {comment.note && <p>“{comment.note}”</p>}
      {answer && <p className={isRight ? 'right-answer' : undefined}>{answer}</p>}
      {onRemove && (
        <button type="button" className="button button--quiet" onClick={onRemove}>
          Remove
        </button>
      )}
    </div>
  );
}

/** What a senior reviewer would have written, why it matters and how we know it's real. */
export function ReviewerComment({ assessed }: { assessed: AssessedPoint }) {
  const { point, outcome } = assessed;
  return (
    <div className="review-comment" data-from="reviewer" data-outcome={outcome}>
      <p className="review-comment__from">
        <strong>A senior reviewer</strong> · {kindNames[point.kind].name} ·{' '}
        <strong>{point.severity}</strong>, {severityAbout[point.severity]}
      </p>
      {outcome === 'missed' && <p className="review-comment__missed">You didn’t mention this.</p>}
      {outcome === 'skipped' && <p>You didn’t mention this, and that’s fine.</p>}
      <blockquote>{point.comment}</blockquote>
      {point.explanation.split('\n\n').map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {point.failingTest && (
        <p className="review-comment__proof">
          How we know: with this pull request, a hidden test fails. It’s called “{point.failingTest}
          ”.
        </p>
      )}
      {point.isRuleUntested && (
        <p className="review-comment__proof">
          How we know: we deleted the rule, and all the tests in this pull request still passed.
        </p>
      )}
    </div>
  );
}

/** Something that's worth a second look, and why it's right. */
export function DecoyComment({ assessed }: { assessed: AssessedDecoy }) {
  return (
    <div className="review-comment" data-from="decoy">
      <p className="review-comment__from">
        <strong>Looks wrong, and is right</strong>
      </p>
      <p>{assessed.decoy.reply}</p>
    </div>
  );
}

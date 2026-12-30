import { useId } from 'react';
import type { ReviewFile } from '../catalog/reviewRecording.ts';
import { PartHeading } from '../parts/PartHeading.tsx';
import { useControlStyle } from '../useIsTakenOver.ts';
import { kindNames } from './commentKinds.ts';
import { canDecide, type Decision, type Draft } from './draft.ts';
import { placeName } from './places.ts';

interface FinishReviewProps {
  draft: Draft;
  files: readonly ReviewFile[];
  onDecide: (decision: Decision) => void;
}

/** The end of a review: what the player has said so far, and the decision that sends it. */
export function FinishReview({ draft, files, onDecide }: FinishReviewProps) {
  const id = useId();
  const controlStyle = useControlStyle();
  const { comments } = draft;
  const canRequest = canDecide(draft, 'request-changes');
  return (
    <section className="finish-review part-card" data-part="task" aria-labelledby={`${id}-heading`}>
      <PartHeading kind="task" id={`${id}-heading`}>
        Finish your review
      </PartHeading>
      {comments.length > 0 && (
        <ul>
          {comments.map(({ line, kind, note }) => (
            <li key={`${line.file}:${line.line}:${kind}`}>
              {kindNames[kind].name}, {placeName(files, line)}
              {note && <>: “{note}”</>}
            </li>
          ))}
        </ul>
      )}
      <p id={`${id}-about`}>
        {canRequest
          ? 'Would you let this merge? You can’t change your review once it’s sent.'
          : 'Would you let this merge? To request changes, comment on a line first.'}
      </p>
      <div className="finish-review__decisions" style={controlStyle}>
        <button type="button" className="button" onClick={() => onDecide('approve')}>
          Approve
        </button>
        <button
          type="button"
          className="button"
          disabled={!canRequest}
          aria-describedby={`${id}-about`}
          onClick={() => onDecide('request-changes')}
        >
          Request changes
        </button>
      </div>
    </section>
  );
}

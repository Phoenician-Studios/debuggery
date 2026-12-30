import type { ReviewPoint } from '../catalog/reviewRecording.ts';
import { goTo } from './goTo.ts';
import { commentElementId, changesElementId, resultsElementId } from './places.ts';

interface CommentStepsProps {
  /** The next problem in the results. The last one leads to what the author changed instead. */
  next: ReviewPoint | undefined;
  author: string;
}

/** Leads from one of the reviewer's comments to the next, which can be thousands of pixels away. */
export function CommentSteps({ next, author }: CommentStepsProps) {
  return (
    <div className="comment-steps">
      <button
        type="button"
        className="button button--quiet"
        onClick={() =>
          next ? goTo(document.getElementById(commentElementId(next.id))) : showChanges()
        }
      >
        {next ? `Next: ${next.title}` : `What ${author} changed after the review`}
      </button>
      <button
        type="button"
        className="text-button"
        onClick={() => goTo(document.getElementById(resultsElementId))}
      >
        Back to the results
      </button>
    </div>
  );
}

function showChanges() {
  const summary = document.getElementById(changesElementId);
  summary?.closest('details')?.setAttribute('open', '');
  goTo(summary);
}

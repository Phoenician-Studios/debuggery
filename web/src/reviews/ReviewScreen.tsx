import { useMemo, useState } from 'react';
import { ScoredChoice } from '../scored-rounds/ScoredChoice.tsx';
import { isSameLine, type LineRef } from '../line-hunt/line.ts';
import { loadBestScores, practicedScore } from '../best-scores/bestScores.ts';
import type { ClearableStore } from '../storage/store.ts';
import { useLineSelection } from '../line-hunt/useLineSelection.ts';
import { DiffView } from '../code/DiffView.tsx';
import { difficultyColors } from '../difficulty/difficulty.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { LateLessonLinks, useLessonLinksAhead } from '../lesson-links/LateLessonLinks.tsx';
import { PartHeading } from '../parts/PartHeading.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import { Workspace } from '../workspace/Workspace.tsx';
import { reviewHref } from '../addresses/hrefs.ts';
import { nextInList } from '../next-step/nextInList.ts';
import { NextStep } from '../next-step/NextStep.tsx';
import { SaveInvitation } from '../account/SaveInvitation.tsx';
import { assess } from './assessment.ts';
import { pageKindOf, reviews } from '../catalog/reviews.ts';
import { CommentForm } from './CommentForm.tsx';
import { DecoyComment, ReviewerComment, YourComment } from './Comments.tsx';
import { DiffFile } from './DiffFile.tsx';
import {
  hasStarted,
  newDraft,
  withComment,
  withDecision,
  withoutComment,
  type Decision,
  type Draft,
} from './draft.ts';
import { FinishReview } from './FinishReview.tsx';
import { changesElementId } from './places.ts';
import type { ReviewRecording } from '../catalog/reviewRecording.ts';
import { answerTo, isRightComment } from './results.ts';
import { ReviewResults } from './ReviewResults.tsx';
import { scoreReview } from './scoring.ts';
import './reviews.css';

export interface ReviewScreenProps {
  review: ReviewRecording;
  /** What the player had written when the page opened. */
  draft: Draft;
  store: ClearableStore;
  /** Whether the player last chose to play for a score, or to practice. */
  startsScored: boolean;
  /** Whether the player can play for a score, or only practice for now. */
  offersScore: boolean;
  onChange: (draft: Draft) => void;
  onScoredChange: (isScored: boolean) => void;
  onStartOver: () => void;
  /** Called for every line selected, the first of which starts the review. */
  onAction: () => void;
  onSent: (reviewId: string, score: number) => void;
}

/** A pull request to read, comment on and decide about. */
export function ReviewScreen({
  review,
  draft: firstDraft,
  store,
  startsScored,
  offersScore,
  onChange,
  onScoredChange,
  onStartOver,
  onAction,
  onSent,
}: ReviewScreenProps) {
  const [draft, setDraft] = useState(firstDraft);
  const [followedChoice, setFollowedChoice] = useState(startsScored);
  // Until there's a comment, the review follows a choice made in Settings or another tab.
  if (!hasStarted(draft) && followedChoice !== startsScored) {
    setFollowedChoice(startsScored);
    setDraft({ ...draft, isScored: startsScored });
  }
  const [wasSentBefore] = useState(firstDraft.decision !== null);
  const headingRef = usePageHeading(pageKindOf(review));
  useLessonLinksAhead();
  const selection = useLineSelection(onAction);
  const isTakenOver = useIsTakenOver();
  const shownDraft = isTakenOver ? draft : newDraft(false);
  const { comments, decision, isScored } = shownDraft;
  const assessment = useMemo(() => assess(review, { comments }), [review, comments]);

  const scores = loadBestScores(store);
  const next = nextInList(reviews, review.id, (id) => scores[id] !== undefined);

  function change(newDraft: Draft) {
    setDraft(newDraft);
    onChange(newDraft);
  }

  function send(newDecision: Decision) {
    const sent = withDecision(draft, newDecision);
    if (sent === draft) return;
    selection.reset();
    change(sent);
    onSent(review.id, isScored ? scoreReview(assessment, newDecision) : practicedScore);
  }

  const below = (file: string) => (line: number) => {
    const here = { file, line };
    const yours = comments.filter((comment) => isSameLine(comment.line, here));
    const isFirst = ({ lines }: { lines: readonly LineRef[] }) =>
      lines[0] !== undefined && isSameLine(lines[0], here);
    const { selected } = selection;
    return (
      <>
        {yours.map((comment) => (
          <YourComment
            key={comment.kind}
            comment={comment}
            {...(decision
              ? {
                  answer: answerTo(comment, assessment),
                  isRight: isRightComment(comment, assessment),
                }
              : { onRemove: () => change(withoutComment(draft, comment)) })}
          />
        ))}
        {decision &&
          assessment.points.map(
            (assessed, index) =>
              isFirst(assessed.point) && (
                <ReviewerComment
                  key={assessed.point.id}
                  assessed={assessed}
                  next={review.points[index + 1]}
                  author={review.author}
                />
              ),
          )}
        {decision &&
          assessment.decoys
            .filter(({ decoy }) => isFirst(decoy))
            .map((assessed) => <DecoyComment key={assessed.decoy.id} assessed={assessed} />)}
        {selected && isSameLine(selected, here) && (
          <CommentForm
            onCancel={selection.cancel}
            onAdd={(kind, note) => {
              change(withComment(draft, { line: here, kind, note }));
              selection.cancel();
            }}
          />
        )}
      </>
    );
  };

  const answered = decision ? [...review.points, ...review.decoys] : [];
  const commentedLines = (path: string) =>
    [...comments.map(({ line }) => line), ...answered.flatMap(({ lines }) => lines.slice(0, 1))]
      .filter(({ file }) => file === path)
      .map(({ line }) => line);

  return (
    <Workspace
      className="review"
      style={{ '--star': difficultyColors[review.difficulty] }}
      brief={
        <>
          <h1 ref={headingRef} tabIndex={-1}>
            {review.title}
          </h1>
          <p className="level__meta">
            {review.stack} · <DifficultyLabel difficulty={review.difficulty} /> · {review.minutes}{' '}
            min
          </p>
          <p>{review.project}</p>
          <section className="part-card" data-part="report" aria-labelledby="description-heading">
            <PartHeading kind="report" id="description-heading">
              What {review.author} wrote
            </PartHeading>
            <p>{review.description.intro}</p>
            <ul>
              {review.description.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
          {!decision && (
            <>
              <p>
                Its own tests pass. Select a line in the changes to comment on it. At the end,
                approve the pull request or request changes. Some are fine as they are.
              </p>
              {isTakenOver && offersScore && (
                <ScoredChoice
                  isScored={isScored}
                  isSettled={hasStarted(draft)}
                  about="80 points for finding the problems and 20 for the right decision. A comment that isn’t about a problem costs up to 5."
                  onChange={(choice) => {
                    change({ ...draft, isScored: choice });
                    onScoredChange(choice);
                  }}
                />
              )}
            </>
          )}
        </>
      }
    >
      {decision && (
        <ReviewResults
          review={review}
          assessment={assessment}
          decision={decision}
          score={isScored ? scoreReview(assessment, decision) : null}
          isNew={!wasSentBefore}
        />
      )}
      <section aria-labelledby="changes-heading">
        <PartHeading kind="evidence" id="changes-heading">
          Files changed
        </PartHeading>
        <noscript>
          <p>You need JavaScript to see every line, comment on it and finish the review.</p>
        </noscript>
        {review.files.map((file) => (
          <DiffFile
            key={file.path}
            file={file}
            selection={isTakenOver && !decision ? selection : null}
            commentedLines={commentedLines(file.path)}
            below={below(file.path)}
          />
        ))}
      </section>
      {decision ? (
        <>
          <details>
            <summary id={changesElementId}>What {review.author} changed after the review</summary>
            {review.improvements.map((diff) => (
              <DiffView key={diff.path} diff={diff} />
            ))}
          </details>
          <button type="button" className="button button--quiet" onClick={onStartOver}>
            Review it again
          </button>
          <NextStep
            store={store}
            currentId={`review:${review.id}`}
            inList={next && { label: `Next code review: ${next.title}`, href: reviewHref(next.id) }}
            finished="You’ve done every code review."
          >
            <LateLessonLinks lessonIds={review.lessons} />
            <SaveInvitation store={store} currentId={`review:${review.id}`} />
          </NextStep>
        </>
      ) : (
        <FinishReview draft={shownDraft} files={review.files} onDecide={send} />
      )}
    </Workspace>
  );
}

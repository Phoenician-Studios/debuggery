import { useEffect, useRef } from 'react';
import type { ReviewRecording } from '../catalog/reviewRecording.ts';
import { PartHeading } from '../parts/PartHeading.tsx';
import type { Assessment } from './assessment.ts';
import { kindNames } from './commentKinds.ts';
import type { Decision } from './draft.ts';
import { lineElementId, placeName } from './places.ts';
import { describeDecision, describeFound } from './results.ts';

interface ReviewResultsProps {
  review: ReviewRecording;
  assessment: Assessment;
  decision: Decision;
  /** Null in practice. */
  score: number | null;
  /** Whether the review was sent just now, and not on an earlier visit. */
  isNew: boolean;
}

const outcomeNames = {
  found: 'Found',
  'other-kind': 'Seen',
  missed: 'Missed',
  skipped: 'Optional',
} as const;

/** How the review compares with a senior reviewer's, before the diff that has the details. */
export function ReviewResults({ review, assessment, decision, score, isNew }: ReviewResultsProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!isNew) return;
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: 'start' });
  }, [isNew]);

  return (
    <section className="part-card review-results" data-part="answer" aria-label="How it went">
      <PartHeading kind="answer" ref={headingRef} tabIndex={-1}>
        {describeFound(assessment)}
      </PartHeading>
      <p>{describeDecision(assessment, decision)}</p>
      {score !== null && (
        <p>
          Your score: <strong>{score}</strong> of 100.
        </p>
      )}
      <ul className="review-results__points">
        {assessment.points.map(({ point, outcome }) => (
          <li key={point.id} data-outcome={outcome}>
            <span className="review-results__outcome">{outcomeNames[outcome]}</span>
            <button
              type="button"
              onClick={() => {
                const [place] = point.lines;
                const line = place && document.getElementById(lineElementId(place));
                line?.scrollIntoView({ block: 'center' });
                line?.focus({ preventScroll: true });
              }}
            >
              {point.title}
            </button>
            <span className="review-results__about">
              {kindNames[point.kind].name}, {point.severity}
              {point.lines[0] && `, ${placeName(review.files, point.lines[0])}`}
            </span>
          </li>
        ))}
      </ul>
      <h3>For your next review</h3>
      <p>{review.takeaway}</p>
    </section>
  );
}

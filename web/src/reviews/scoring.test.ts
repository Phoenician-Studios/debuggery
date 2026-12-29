import { expect, it } from 'vitest';
import type { CommentKind, ReviewRecording } from '../catalog/reviewRecording.ts';
import { assess } from './assessment.ts';
import type { Decision, PlayerComment } from './draft.ts';
import { sampleReview } from './sampleReview.ts';
import { scoreReview } from './scoring.ts';

const on = (line: number, kind: CommentKind): PlayerComment => ({
  line: { file: 'src/lamp.ts', line },
  kind,
  note: '',
});

function score(
  comments: PlayerComment[],
  decision: Decision = 'request-changes',
  review: Pick<ReviewRecording, 'points' | 'decoys'> = sampleReview,
) {
  return scoreReview(assess(review, { comments }), decision);
}

const both = [on(1, 'correctness'), on(2, 'missing-test')];

it('gives everything for the problems and the decision, with or without the nit', () => {
  expect(score(both)).toBe(100);
  expect(score([...both, on(3, 'taste')])).toBe(100);
  expect(score(both, 'approve')).toBe(80);
});

it('shares the points between the problems, and keeps most of them for another kind', () => {
  expect(score([on(1, 'correctness')])).toBe(60);
  expect(score([on(1, 'security')])).toBe(50);
});

it('takes little for a comment that is not about a problem, and less for a matter of taste', () => {
  expect(score([...both, on(4, 'security')])).toBe(95);
  expect(score([...both, on(8, 'security')])).toBe(95);
  expect(score([...both, on(8, 'taste')])).toBe(98);
});

it('leaves nothing but the minimum for commenting everywhere or approving blindly', () => {
  const everywhere = (kind: CommentKind) =>
    Array.from({ length: 60 }, (_, index) => on(index + 1, kind));
  expect(score(everywhere('correctness'))).toBe(10);
  expect(score(everywhere('taste'))).toBe(10);
  expect(score([], 'approve')).toBe(10);
});

it('gives everything for approving a pull request with nothing wrong', () => {
  const clean = { ...sampleReview, points: [] };
  expect(score([], 'approve', clean)).toBe(100);
  expect(score([on(8, 'security')], 'request-changes', clean)).toBe(75);
});

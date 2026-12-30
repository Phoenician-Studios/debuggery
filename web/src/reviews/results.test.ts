import { expect, it } from 'vitest';
import type { CommentKind } from '../catalog/reviewRecording.ts';
import { assess } from './assessment.ts';
import type { PlayerComment } from './draft.ts';
import { answerTo, describeDecision, describeFound, isRightComment } from './results.ts';
import { sampleReview } from './sampleReview.ts';

const on = (line: number, kind: CommentKind): PlayerComment => ({
  line: { file: 'src/lamp.ts', line },
  kind,
  note: '',
});
const assessed = (...comments: PlayerComment[]) => assess(sampleReview, { comments });
const clean = assess({ ...sampleReview, points: [] }, { comments: [] });

it('says how many problems were found, without the nit', () => {
  expect(describeFound(assessed())).toBe('There were 2 problems to find');
  expect(describeFound(assessed(on(1, 'security'), on(3, 'taste')))).toBe(
    'You found 1 of the 2 problems',
  );
  expect(describeFound(assessed(on(1, 'correctness'), on(2, 'missing-test')))).toBe(
    'You found all 2 problems',
  );
  const [onlyPoint] = sampleReview.points;
  const single = { ...sampleReview, points: onlyPoint ? [onlyPoint] : [] };
  expect(describeFound(assess(single, { comments: [] }))).toBe('There was one problem to find');
  expect(describeFound(assess(single, { comments: [on(1, 'correctness')] }))).toBe(
    'You found the problem',
  );
  expect(describeFound(clean)).toBe('This pull request had no problems to find');
});

it('compares the decision with ours', () => {
  expect(describeDecision(assessed(), 'request-changes')).toBe(
    'You requested changes, and so would we: 1 thing has to change before the merge.',
  );
  expect(describeDecision(assessed(), 'approve')).toBe(
    'You approved it. We’d request changes: 1 thing has to change before the merge.',
  );
  expect(describeDecision(clean, 'approve')).toBe(
    'You approved it, and so would we: nothing in it has to change before the merge.',
  );
});

it('answers every comment, and calls none of them wrong', () => {
  const comments = [on(1, 'correctness'), on(1, 'security'), on(4, 'security'), on(9, 'taste')];
  const assessment = assessed(...comments);
  expect(comments.map((comment) => answerTo(comment, assessment))).toEqual([
    'You found it: Something on line 1.',
    'You saw it, and we’d call it correctness: Something on line 1.',
    'Worth a second look, but this one is right.',
    'We didn’t plan for this one. It may well be a fair point.',
  ]);
  expect(comments.map((comment) => isRightComment(comment, assessment))).toEqual([
    true,
    false,
    false,
    false,
  ]);
});

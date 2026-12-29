import { describe, expect, it } from 'vitest';
import type { CommentKind } from '../catalog/reviewRecording.ts';
import { assess, rightDecisionFor } from './assessment.ts';
import type { PlayerComment } from './draft.ts';
import { sampleReview } from './sampleReview.ts';

const on = (line: number, kind: CommentKind, file = 'src/lamp.ts'): PlayerComment => ({
  line: { file, line },
  kind,
  note: '',
});

const outcomes = (...comments: PlayerComment[]) =>
  assess(sampleReview, { comments }).points.map(({ outcome }) => outcome);

describe('assess', () => {
  it('finds a problem by its line, and says when the kind was another one', () => {
    expect(outcomes()).toEqual(['missed', 'missed', 'skipped']);
    expect(outcomes(on(1, 'correctness'), on(3, 'taste'))).toEqual(['found', 'missed', 'found']);
    expect(outcomes(on(1, 'security'))).toEqual(['other-kind', 'missed', 'skipped']);
  });

  it('goes by the kind where two problems share a line', () => {
    expect(outcomes(on(1, 'missing-test'))).toEqual(['missed', 'found', 'skipped']);
  });

  it('takes a comment anywhere in the file a problem names, if the kind is right', () => {
    expect(outcomes(on(9, 'missing-test', 'test/lamp.test.ts'))[1]).toBe('found');
    expect(outcomes(on(9, 'taste', 'test/lamp.test.ts'))[1]).toBe('missed');
  });

  it('keeps comments on something right apart from those we have no answer to', () => {
    const onDecoy = on(4, 'security');
    const elsewhere = on(5, 'performance');
    const { decoys, unplanned } = assess(sampleReview, { comments: [onDecoy, elsewhere] });
    expect(decoys[0]?.comments).toEqual([onDecoy]);
    expect(unplanned).toEqual([elsewhere]);
  });

  it('answers a suspicion before a nit, where a line has both', () => {
    const decoys = [{ id: 'fine', lines: [{ file: 'src/lamp.ts', line: 3 }], reply: 'It is.' }];
    const suspicion = on(3, 'security');
    const nit = on(3, 'taste');
    const result = assess({ ...sampleReview, decoys }, { comments: [suspicion, nit] });
    expect(result.decoys[0]?.comments).toEqual([suspicion]);
    expect(result.points[2]?.comments).toEqual([nit]);
  });

  it('still counts a nit that was called something else', () => {
    expect(outcomes(on(3, 'correctness'))[2]).toBe('other-kind');
  });
});

it('asks for changes only when something blocks', () => {
  expect(rightDecisionFor(sampleReview)).toBe('request-changes');
  expect(rightDecisionFor({ points: sampleReview.points.slice(1) })).toBe('approve');
  expect(rightDecisionFor({ points: [] })).toBe('approve');
});

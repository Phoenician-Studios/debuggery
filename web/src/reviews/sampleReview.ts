import type { ReviewPoint, ReviewRecording } from '../catalog/reviewRecording.ts';

const file = 'src/lamp.ts';

function pointAt(line: number, point: Partial<ReviewPoint>): ReviewPoint {
  return {
    id: `point-${line}`,
    kind: 'correctness',
    severity: 'blocking',
    title: `Something on line ${line}`,
    comment: 'Could we change this?',
    explanation: 'It breaks.',
    lines: [{ file, line }],
    ...point,
  };
}

/** A small review for tests. Lines 1 and 2 have a problem, and line 4 only looks wrong. */
export const sampleReview: Pick<ReviewRecording, 'points' | 'decoys'> = {
  points: [
    pointAt(1, {}),
    pointAt(2, {
      kind: 'missing-test',
      severity: 'non-blocking',
      lines: [
        { file, line: 2 },
        { file, line: 1 },
      ],
      anywhereIn: 'test/lamp.test.ts',
    }),
    pointAt(3, { kind: 'taste', severity: 'nit' }),
  ],
  decoys: [{ id: 'fine', lines: [{ file, line: 4 }], reply: 'It is right.' }],
};

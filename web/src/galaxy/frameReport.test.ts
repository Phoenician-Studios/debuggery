import { describe, expect, it } from 'vitest';
import { describeFrames, reportFrames, type FrameReport } from './frameReport.ts';

const frames = (...groups: [count: number, milliseconds: number][]) =>
  groups.flatMap(([count, milliseconds]) => Array<number>(count).fill(milliseconds));

describe('reportFrames', () => {
  it('has nothing to say without frames', () => {
    expect(reportFrames([])).toBeNull();
  });

  it('finds the typical, slow and longest frames in any order', () => {
    expect(reportFrames(frames([1, 90], [2, 40], [17, 16]))).toMatchObject({
      frameCount: 20,
      typical: 16,
      slow: 90,
      longest: 90,
    });
    expect(reportFrames([12])).toMatchObject({ typical: 12, slow: 12, longest: 12 });
  });

  it.each([
    ['smooth', frames([98, 16.7], [2, 50])],
    ['some-stutter', frames([90, 16.7], [10, 50])],
    ['some-stutter', frames([100, 33])],
    ['stutters', frames([90, 16.7], [10, 100])],
    ['stutters', frames([100, 50])],
  ])('calls it %s', (verdict, milliseconds) => {
    expect(reportFrames(milliseconds)?.verdict).toBe(verdict);
  });
});

it('puts the result in plain words', () => {
  const report: FrameReport = {
    frameCount: 480,
    typical: 16.7,
    slow: 24.2,
    longest: 51,
    verdict: 'smooth',
  };
  const screen = { resolution: 0.75, width: 390, height: 844, pixelRatio: 3 };
  expect(describeFrames(report, screen)).toBe(
    `The map runs smoothly here.
Typical frame: 17 ms, about 60 a second
Slowest 1 in 20: over 24 ms
Longest: 51 ms
Drawn at 75% of full resolution
Screen: 390 × 844 at 3x, 480 frames`,
  );
});

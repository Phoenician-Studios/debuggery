export interface FrameReport {
  frameCount: number;
  /** Half the frames were at least this quick, in milliseconds. */
  typical: number;
  /** One frame in twenty took longer than this. */
  slow: number;
  longest: number;
  verdict: 'smooth' | 'some-stutter' | 'stutters';
}

/** Two frames of a 60 Hz screen, plus a little for uneven timers. One missed frame is hard to see. */
const oneMissedFrame = 36;
const threeMissedFrames = 68;

/** Sums up how evenly frames arrived. Null when there were none to judge. */
export function reportFrames(milliseconds: readonly number[]): FrameReport | null {
  if (milliseconds.length === 0) return null;
  const sorted = milliseconds.toSorted((a, b) => a - b);
  const at = (share: number) =>
    sorted[Math.min(sorted.length - 1, Math.floor(share * sorted.length))] ?? 0;
  const [typical, slow] = [at(0.5), at(0.95)];
  const isTypicallyFast = typical <= 20;
  return {
    frameCount: sorted.length,
    typical,
    slow,
    longest: at(1),
    verdict:
      isTypicallyFast && slow <= oneMissedFrame
        ? 'smooth'
        : typical <= oneMissedFrame && slow <= threeMissedFrames
          ? 'some-stutter'
          : 'stutters',
  };
}

const verdictText: Record<FrameReport['verdict'], string> = {
  smooth: 'The map runs smoothly here.',
  'some-stutter': 'The map stutters a little here.',
  stutters: 'The map stutters here.',
};

interface TestedOn {
  /** The share of full resolution the map ended up drawing at. */
  resolution: number;
  width: number;
  height: number;
  pixelRatio: number;
}

export function describeFrames(report: FrameReport, screen: TestedOn): string {
  const { frameCount, typical, slow, longest, verdict } = report;
  const pixelRatio = Number(screen.pixelRatio.toFixed(2));
  return [
    verdictText[verdict],
    `Typical frame: ${Math.round(typical)} ms, about ${Math.round(1000 / Math.max(typical, 1))} a second`,
    `Slowest 1 in 20: over ${Math.round(slow)} ms`,
    `Longest: ${Math.round(longest)} ms`,
    `Drawn at ${Math.round(screen.resolution * 100)}% of full resolution`,
    `Screen: ${screen.width} × ${screen.height} at ${pixelRatio}x, ${frameCount} frames`,
  ].join('\n');
}

import { useEffect, useRef, useState } from 'react';
import { CopyableText } from '../CopyableText.tsx';
import type { LevelSummary } from '../levels/recording.ts';
import type { ChartedConstellation } from './chart.ts';
import { describeFrames, reportFrames } from './frameReport.ts';
import { startTestFlight, type Landing } from './testFlight.ts';
import './galaxy-map.css';

interface SmoothnessTestProps {
  chart: readonly ChartedConstellation<LevelSummary>[];
}

/** Flies around the map for a few seconds and says how smoothly this device drew it. */
export function SmoothnessTest({ chart }: SmoothnessTestProps) {
  const [isFlying, setIsFlying] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  function land({ frames, resolution, wasDrawn }: Landing) {
    const report = wasDrawn ? reportFrames(frames) : null;
    const { innerWidth: width, innerHeight: height, devicePixelRatio: pixelRatio } = window;
    setResult(
      report
        ? describeFrames(report, { resolution, width, height, pixelRatio })
        : 'This browser couldn’t draw the map, so there’s nothing to time.',
    );
    setIsFlying(false);
  }

  return (
    <section aria-labelledby="smoothness-heading">
      <h2 id="smoothness-heading">Is the map smooth here?</h2>
      <p>
        Flies around the map for about nine seconds, filling the screen, and times every frame. The
        result stays on this device unless you copy it.
      </p>
      <button
        type="button"
        className="button button--quiet"
        disabled={isFlying}
        onClick={() => setIsFlying(true)}
      >
        {result ? 'Test it again' : 'Test the map'}
      </button>
      <div role="status">
        {isFlying ? 'Testing…' : result && <CopyableText text={result} label="Test result" />}
      </div>
      {isFlying && <TestFlight chart={chart} onLanding={land} />}
    </section>
  );
}

function TestFlight({
  chart,
  onLanding,
}: SmoothnessTestProps & { onLanding: (landing: Landing) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const latestOnLanding = useRef(onLanding);
  useEffect(() => {
    latestOnLanding.current = onLanding;
  });

  useEffect(() => {
    if (!canvasRef.current) return;
    return startTestFlight({
      canvas: canvasRef.current,
      size: { width: window.innerWidth, height: window.innerHeight },
      detail: window.matchMedia('(min-width: 60rem)').matches ? 1 : 0.5,
      chart,
      onLanding: (landing) => latestOnLanding.current(landing),
    });
  }, [chart]);

  return <canvas ref={canvasRef} className="test-flight" aria-hidden="true" />;
}

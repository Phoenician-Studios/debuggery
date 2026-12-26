import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react';
import { FallbackBoundary } from '../../bug-hunt/FallbackBoundary.tsx';

interface LateWalkthroughProps {
  load: () => Promise<ComponentType>;
  /** The player has run a design, so the walkthrough may be needed soon. */
  hasRun: boolean;
  isSolved: boolean;
}

/**
 * How to think a lab through, shown once it's solved. Nobody needs it before that, so the page
 * doesn't wait for it. It downloads after the first run, to be there by the time a design holds.
 */
export function LateWalkthrough({ load, hasRun, isSolved }: LateWalkthroughProps) {
  const [Walkthrough] = useState(() => lazy(async () => ({ default: await load() })));
  useEffect(() => {
    // Only a head start. If it fails, the walkthrough says so when it's time to show it.
    if (hasRun) load().catch(() => undefined);
  }, [hasRun, load]);
  if (!isSolved) return null;
  return (
    <FallbackBoundary
      fallback={
        <p>
          How to think it through didn’t load. Check your connection, then reload the page. Your
          runs are saved.
        </p>
      }
    >
      <Suspense fallback={null}>
        <Walkthrough />
      </Suspense>
    </FallbackBoundary>
  );
}

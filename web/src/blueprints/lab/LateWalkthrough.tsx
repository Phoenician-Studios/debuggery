import { Suspense, type ComponentType } from 'react';
import { FallbackBoundary } from '../../bug-hunt/FallbackBoundary.tsx';

/** What to learn from a solved lab. It downloads by then, so that opening the lab doesn't wait for it. */
export function LateWalkthrough({ Walkthrough }: { Walkthrough: ComponentType }) {
  return (
    <FallbackBoundary
      fallback={
        <p>
          How to think it through didn’t load. Your runs are saved, so reload the page to read it.
        </p>
      }
    >
      <Suspense fallback={null}>
        <Walkthrough />
      </Suspense>
    </FallbackBoundary>
  );
}

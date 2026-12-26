import { lazy, Suspense } from 'react';
import { FallbackBoundary } from '../bug-hunt/FallbackBoundary.tsx';
import type { ResetProgressProps } from './ResetProgress.tsx';

const ResetProgress = lazy(() => import('./ResetProgress.tsx'));

/**
 * The reset, downloaded once the map is there, because it needs to know everything a player can
 * have saved. It's the last thing in the list, so nothing moves when it arrives. If the download
 * fails, the list does without it until the site is opened again.
 */
export function LateResetProgress(props: ResetProgressProps) {
  return (
    <FallbackBoundary fallback={null}>
      <Suspense fallback={null}>
        <ResetProgress {...props} />
      </Suspense>
    </FallbackBoundary>
  );
}

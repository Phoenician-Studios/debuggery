import { lazy, Suspense, useEffect, type ComponentProps, type ComponentType } from 'react';
import type { NextStep as NextStepComponent } from './NextStep.tsx';

type NextStepProps = ComponentProps<typeof NextStepComponent>;

const download = () => import('./NextStep.tsx');

const LoadedNextStep = lazy<ComponentType<NextStepProps>>(() =>
  download().then(
    ({ NextStep }) => ({ default: NextStep }),
    // What was solved matters more than what's next, so the page goes on without it.
    () => ({ default: () => null }),
  ),
);

/** Fetches the next step while the player works, for a page that shows it once it's solved. */
export function useNextStepAhead() {
  useEffect(() => {
    download().catch(() => {});
  }, []);
}

/** A `NextStep` that the page didn't wait for. It's left out when it couldn't be downloaded. */
export function LateNextStep(props: NextStepProps) {
  return (
    <Suspense>
      <LoadedNextStep {...props} />
    </Suspense>
  );
}

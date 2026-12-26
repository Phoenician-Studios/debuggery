import { useEffect, useState } from 'react';

/** How many stand-ins are on the screen, and since when there has been at least one. */
let shown = 0;
let since = 0;

/**
 * For how many milliseconds the page had been loading when this stand-in first drew. A page can
 * wait for its code and then for its content, each with a stand-in of its own. This lets the second
 * go on where the first left off, so the shapes don't disappear and fade in again.
 */
export function useTimeLoading(): number {
  const [timeLoading] = useState(() => (shown > 0 ? Math.round(performance.now() - since) : 0));

  useEffect(() => {
    if (shown === 0) since = performance.now() - timeLoading;
    shown += 1;
    return () => {
      shown -= 1;
    };
  }, [timeLoading]);

  return timeLoading;
}

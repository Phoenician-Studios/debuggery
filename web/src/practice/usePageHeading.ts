import { useEffect, useRef } from 'react';

/** Starts a new screen at the top, with focus on its heading so screen readers announce it. */
export function usePageHeading() {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return headingRef;
}

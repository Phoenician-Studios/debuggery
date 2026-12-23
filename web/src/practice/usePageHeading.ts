import { useEffect, useRef } from 'react';
import { setPageTitle } from '../pageTitle.ts';

/**
 * Starts a new screen at the top, with focus on its heading so screen readers announce it, and
 * names the browser tab after that heading.
 */
export function usePageHeading() {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
    setPageTitle(headingRef.current?.textContent);
  }, []);

  return headingRef;
}

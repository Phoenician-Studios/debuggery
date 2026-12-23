import { useEffect, useRef } from 'react';
import { setPageTitle } from '../pageTitle.ts';

/**
 * Starts a new screen at the top, with focus on its heading so screen readers announce it, and
 * names the browser tab after that heading. A page whose heading is used elsewhere on the site, such
 * as "Queues", also gives the section it's in.
 */
export function usePageHeading(section?: string) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const heading = headingRef.current?.textContent;
    setPageTitle(heading && section ? `${heading} · ${section}` : heading);
  }, [section]);

  return headingRef;
}

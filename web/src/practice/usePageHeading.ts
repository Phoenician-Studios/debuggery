import { useEffect, useRef, useState } from 'react';
import { keptPosition } from '../keptPosition.ts';
import { setPageTitle } from '../pageTitle.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';

/**
 * Starts a new screen at the top, or where the reader left it, with focus on its heading so screen
 * readers announce it. A page that the build wrote is already being read, so it stays as it is. Also
 * names the browser tab after that heading. A page whose heading is used elsewhere on the site, such
 * as "Queues", also gives the section it's in.
 */
export function usePageHeading(section?: string) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isTakenOver = useIsTakenOver();
  const [isNewScreen] = useState(isTakenOver);

  useEffect(() => {
    if (!isNewScreen) return;
    window.scrollTo(0, keptPosition() ?? 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [isNewScreen]);

  useEffect(() => {
    const heading = headingRef.current?.textContent;
    setPageTitle(heading && section ? `${heading} · ${section}` : heading);
  }, [section]);

  return headingRef;
}

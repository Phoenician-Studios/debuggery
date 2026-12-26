import { useCallback, useEffect, useRef } from 'react';
import { sectionHeadingId } from '../contents/sections.ts';

/** The last section that starts above this height on the screen: the one being read. */
export function sectionBeingRead<T extends Pick<Element, 'getBoundingClientRect'>>(
  sections: readonly T[],
  height: number,
): T | undefined {
  return sections.findLast((section) => section.getBoundingClientRect().top <= height);
}

const headings = `[id^="${sectionHeadingId('')}"]`;

const topOf = (element: Element) => element.getBoundingClientRect().top;

/**
 * Keeps the section being read where it is on the screen when what's above it changes size.
 * Call the function it returns just before `content` changes.
 */
export function useKeepPlace(content: string | undefined): () => void {
  const place = useRef<{ headingId: string; top: number } | null>(null);

  // An effect rather than a layout effect, so the code viewers inside have been drawn by now.
  useEffect(() => {
    if (!place.current) return;
    const { headingId, top } = place.current;
    place.current = null;
    // Found again by its id, because the change can have drawn the heading anew.
    const heading = document.getElementById(headingId);
    if (heading) window.scrollBy({ top: topOf(heading) - top, behavior: 'instant' });
  }, [content]);

  return useCallback(() => {
    const heading = sectionBeingRead(
      [...document.querySelectorAll(headings)],
      window.innerHeight / 3,
    );
    place.current = heading ? { headingId: heading.id, top: topOf(heading) } : null;
  }, []);
}

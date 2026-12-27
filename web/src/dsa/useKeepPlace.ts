import { useCallback, useEffect, useRef } from 'react';
import { sectionHeadingId } from '../contents/sections.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';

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
 * Call the function it returns just before `content` changes. A page that the build wrote can change
 * by itself as the app takes it over, to the language the reader chose last, so then it's called here.
 */
export function useKeepPlace(content: string | undefined): () => void {
  const isTakenOver = useIsTakenOver();
  const place = useRef<{ headingId: string; top: number } | null>(null);

  // An effect rather than a layout effect, so the code viewers inside have been drawn by now.
  useEffect(() => {
    if (!place.current) return;
    const { headingId, top } = place.current;
    place.current = null;
    // Found again by its id, because the change can have drawn the heading anew.
    const heading = document.getElementById(headingId);
    const moved = heading ? topOf(heading) - top : 0;
    // Scrolling by nothing would still stop a scroll that the reader has just started.
    if (moved !== 0) window.scrollBy({ top: moved, behavior: 'instant' });
  }, [content, isTakenOver]);

  const rememberPlace = useCallback(() => {
    const heading = sectionBeingRead(
      [...document.querySelectorAll(headings)],
      window.innerHeight / 3,
    );
    place.current = heading ? { headingId: heading.id, top: topOf(heading) } : null;
  }, []);

  useEffect(() => {
    if (!isTakenOver) rememberPlace();
  }, [isTakenOver, rememberPlace]);

  return rememberPlace;
}

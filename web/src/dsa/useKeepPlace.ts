import { useEffect, useRef, type RefObject } from 'react';

/** The last section that starts above this height on the screen: the one being read. */
export function sectionBeingRead<T extends Pick<Element, 'getBoundingClientRect'>>(
  sections: readonly T[],
  height: number,
): T | undefined {
  return sections.findLast((section) => section.getBoundingClientRect().top <= height);
}

/**
 * Keeps the section being read where it is on the screen when what's above it changes size.
 * Call the function it returns just before `content` changes.
 */
export function useKeepPlace(containerRef: RefObject<HTMLElement | null>, content: string) {
  const place = useRef<{ section: Element; top: number } | null>(null);

  // An effect rather than a layout effect, so the code viewers inside have been drawn by now.
  useEffect(() => {
    if (!place.current) return;
    const { section, top } = place.current;
    place.current = null;
    window.scrollBy({ top: section.getBoundingClientRect().top - top, behavior: 'instant' });
  }, [content]);

  return () => {
    const sections = [
      ...(containerRef.current?.querySelectorAll('section[aria-labelledby]') ?? []),
    ];
    const section = sectionBeingRead(sections, window.innerHeight / 3);
    place.current = section ? { section, top: section.getBoundingClientRect().top } : null;
  };
}

/** A part of a page that its list of contents leads to. */
export interface PageSection {
  id: string;
  title: string;
}

/** The id of a section's heading on the page. */
export const sectionHeadingId = (sectionId: string) => `section-${sectionId}`;

/** Turns a heading's text into an id: "Don't push twice" becomes `dont-push-twice`. */
export function sectionIdOf(title: string): string {
  return title
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-|-$/g, '');
}

export interface Reading {
  /** How far each heading is from the top of the window, in order. */
  headingTops: readonly number[];
  windowHeight: number;
  /** The page can't be scrolled any further. */
  isAtEnd: boolean;
}

/**
 * Which section is being read: the last one whose heading has come into the upper third of the
 * window. At the end of the page it's the last one, which can be too short to get that far.
 * There's none before the first heading.
 */
export function currentSection({ headingTops, windowHeight, isAtEnd }: Reading): number | null {
  if (headingTops.length === 0) return null;
  if (isAtEnd) return headingTops.length - 1;
  const current = headingTops.findLastIndex((top) => top <= windowHeight / 3);
  return current === -1 ? null : current;
}

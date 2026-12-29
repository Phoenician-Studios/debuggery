import { useEffect, useState } from 'react';
import type { LessonLinks as LessonLinksComponent } from './LessonLinks.tsx';

let loaded: typeof LessonLinksComponent | undefined;

/** Downloads the links and the list of lessons they come from. Null when that doesn't work. */
async function loadLessonLinks() {
  try {
    loaded ??= (await import('./LessonLinks.tsx')).LessonLinks;
    return loaded;
  } catch {
    return null;
  }
}

/**
 * Fetches the links while the player reads, for a page that shows them later. The page doesn't
 * wait for them, because the titles of every lesson come with them.
 */
export function useLessonLinksAhead() {
  useEffect(() => {
    void loadLessonLinks();
  }, []);
}

/**
 * The lessons that explain what was just solved. They show at once when they were fetched ahead,
 * and are left out when they couldn't be.
 */
export function LateLessonLinks({ lessonIds }: { lessonIds: readonly string[] }) {
  // A component is a function, and so is an update to state, so it's stored inside an object.
  const [links, setLinks] = useState({ LessonLinks: loaded });
  const isMissing = !links.LessonLinks;
  useEffect(() => {
    if (!isMissing) return undefined;
    let isGone = false;
    void loadLessonLinks().then((arrived) => {
      if (arrived && !isGone) setLinks({ LessonLinks: arrived });
    });
    return () => {
      isGone = true;
    };
  }, [isMissing]);
  return links.LessonLinks ? <links.LessonLinks lessonIds={lessonIds} /> : null;
}

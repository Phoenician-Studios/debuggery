import { useEffect, useState } from 'react';
import { currentSection, sectionHeadingId, type PageSection } from './sections.ts';

/** The id of the section being read, kept up to date while the page scrolls. */
export function useCurrentSection(sections: readonly PageSection[]): string | null {
  const [currentId, setCurrentId] = useState<string | null>(null);
  // The list is a new one on every render, so the effect goes by what's in it.
  const ids = sections.map(({ id }) => id).join(' ');

  useEffect(() => {
    const sectionIds = ids.split(' ');
    const update = () => {
      const page = document.documentElement;
      const index = currentSection({
        headingTops: sectionIds.map(
          (id) => document.getElementById(sectionHeadingId(id))?.getBoundingClientRect().top ?? 0,
        ),
        windowHeight: window.innerHeight,
        isAtEnd: window.scrollY > 0 && window.scrollY + window.innerHeight >= page.scrollHeight - 2,
      });
      setCurrentId(index === null ? null : (sectionIds[index] ?? null));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ids]);

  return currentId;
}

import type { ReactNode } from 'react';
import { homeHref } from '../bug-hunt/useHashRoute.ts';
import { placeOf, sections, type SectionId } from './places.ts';

/** The logo and the menu. On a phone the menu is a bar at the bottom of the screen. */
export function SiteHeader({ hash }: { hash: string }) {
  const { section, isWorkspace } = placeOf(hash);
  return (
    <header className="site-header" data-workspace={isWorkspace}>
      <a className="site-header__name" href={homeHref}>
        Debuggery
      </a>
      <nav className="site-header__nav" aria-label="Main">
        {sections.map(({ id, name, href }) => (
          <a key={id} href={href} aria-current={id === section ? 'true' : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {icons[id]}
            </svg>
            {name}
          </a>
        ))}
      </nav>
    </header>
  );
}

const icons: Record<SectionId, ReactNode> = {
  // A star, like the ones on the map.
  'bug-hunt': <path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" />,
  // The signal an incident sends out there.
  incidents: (
    <>
      <circle cx="12" cy="12" r="1.5" />
      <path d="M8 7.5a6.4 6.4 0 0 0 0 9M16 7.5a6.4 6.4 0 0 1 0 9M5 4.5a10.6 10.6 0 0 0 0 15M19 4.5a10.6 10.6 0 0 1 0 15" />
    </>
  ),
  // Boxes joined by lines, the way a system is drawn.
  labs: (
    <path d="M3.5 4.5h6v5h-6zM14.5 4.5h6v5h-6zM9 14.5h6v5H9zM9.5 7h5M6.5 9.5v3h11v-3M12 12.5v2" />
  ),
  learn: (
    <path d="M12 6.5C9.5 4.8 6.5 4.5 3.5 5v13.5c3-.5 6-.2 8.5 1.5 2.5-1.7 5.5-2 8.5-1.5V5c-3-.5-6-.2-8.5 1.5zM12 6.5V20" />
  ),
  progress: <path d="M4 20V13M9.5 20V9M15 20v-6M20.5 20V4" />,
};

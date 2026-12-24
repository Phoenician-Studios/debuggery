import { homeHref } from '../bug-hunt/useHashRoute.ts';
import { placeOf, sections } from './places.ts';
import { SectionIcon } from './SectionIcon.tsx';

interface SiteHeaderProps {
  hash: string;
  /** Where Bug Hunt opens: the galaxy, or the list for someone who used that last. */
  bugHuntHref: string;
}

/** The logo and the menu. On a phone the menu is a bar at the bottom of the screen. */
export function SiteHeader({ hash, bugHuntHref }: SiteHeaderProps) {
  const { section, isWorkspace } = placeOf(hash);
  return (
    <header className="site-header" data-workspace={isWorkspace}>
      <a className="site-header__name" href={homeHref}>
        Debuggery
      </a>
      <nav className="site-header__nav" aria-label="Main">
        {sections.map(({ id, name, href }) => (
          <a
            key={id}
            href={id === 'bug-hunt' ? bugHuntHref : href}
            aria-current={id === section ? 'true' : undefined}
          >
            <SectionIcon section={id} />
            {name}
          </a>
        ))}
      </nav>
    </header>
  );
}

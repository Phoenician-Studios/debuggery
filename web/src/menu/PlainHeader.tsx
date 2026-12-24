import { homeHref } from '../bug-hunt/useHashRoute.ts';
import { sections } from './places.ts';

/** Stands in for the header when that breaks, so the page under it can still be used. */
export function PlainHeader() {
  return (
    <header className="site-header" data-workspace="false">
      <a className="site-header__name" href={homeHref}>
        Debuggery
      </a>
      <nav className="site-header__nav" aria-label="Main">
        {sections.map(({ id, name, href }) => (
          <a key={id} href={href}>
            {name}
          </a>
        ))}
      </nav>
    </header>
  );
}

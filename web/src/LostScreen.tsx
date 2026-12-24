import { useEffect } from 'react';
import { homeHref } from './bug-hunt/useHashRoute.ts';
import { usePageHeading } from './practice/usePageHeading.ts';

interface LostScreenProps {
  /** What was looked for, such as "There’s no problem called “sort-it”." */
  message?: string;
  /** Somewhere closer than the home page to carry on from. */
  nearby?: { name: string; href: string };
}

/** Where a link ends up when there's nothing at its address. */
export function LostScreen({
  message = 'Nothing on Debuggery has this address.',
  nearby,
}: LostScreenProps) {
  const headingRef = usePageHeading();
  useEffect(keepOutOfSearch, []);
  return (
    <section className="lost" aria-labelledby="lost-heading">
      <span className="lost__star" aria-hidden="true" />
      <h1 id="lost-heading" ref={headingRef} tabIndex={-1}>
        Page not found
      </h1>
      <p>{message} The link may be old or missing a letter.</p>
      <p className="notice__actions">
        <a className="button" href={homeHref}>
          Go to the home page
        </a>
        {nearby && <a href={nearby.href}>{nearby.name}</a>}
      </p>
    </section>
  );
}

/** A wrong address still gets an answer from the server, so only this tells search engines to skip it. */
function keepOutOfSearch() {
  const robots = document.createElement('meta');
  robots.name = 'robots';
  robots.content = 'noindex';
  document.head.append(robots);
  return () => robots.remove();
}

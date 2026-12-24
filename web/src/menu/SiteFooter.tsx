import { privacyHref } from '../bug-hunt/useHashRoute.ts';
import { feedbackHref } from '../visitor-feedback/feedbackRoute.ts';
import { shapeOf } from './places.ts';

/** The links at the end of a page. The map has its own, and a workspace keeps to the work. */
export function SiteFooter({ hash }: { hash: string }) {
  if (['map', 'workspace'].includes(shapeOf(hash))) return null;
  return (
    <footer className="site-footer">
      <nav className="site-footer__links" aria-label="About this site">
        <a href={feedbackHref(hash)}>Feedback</a>
        <a href={privacyHref}>Privacy</a>
      </nav>
    </footer>
  );
}

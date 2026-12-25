import { privacyHref } from '../bug-hunt/useHashRoute.ts';
import { interviewPlanHref } from '../practice/practiceRoute.ts';
import { feedbackHref } from '../visitor-feedback/feedbackRoute.ts';
import { shapeOf } from './places.ts';

interface SiteFooterProps {
  address: string;
  /** The player has an interview plan to go back to. */
  hasPlan: boolean;
}

/**
 * The links at the end of a page. The map has its own. A workspace keeps to the work, except for the
 * way back to the plan it was opened from.
 */
export function SiteFooter({ address, hasPlan }: SiteFooterProps) {
  const shape = shapeOf(address);
  const isWorkspace = shape === 'workspace';
  const leadsToPlan = hasPlan && address !== interviewPlanHref;
  if (shape === 'map' || (isWorkspace && !leadsToPlan)) return null;
  return (
    <footer className="site-footer">
      {leadsToPlan && (
        <a className="button button--quiet" href={interviewPlanHref}>
          Back to your plan
        </a>
      )}
      {!isWorkspace && (
        <nav className="site-footer__links" aria-label="About this site">
          <a href={feedbackHref(address)}>Feedback</a>
          <a href={privacyHref}>Privacy</a>
        </nav>
      )}
    </footer>
  );
}

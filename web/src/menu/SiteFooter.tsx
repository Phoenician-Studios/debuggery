import { privacyHref, reviewsHref } from '../bug-hunt/useHashRoute.ts';
import { topicsHref } from '../dsa/dsaRoute.ts';
import {
  interviewPlanHref,
  interviewPracticeHref,
  problemsHref,
} from '../practice/practiceRoute.ts';
import { feedbackHref } from '../visitor-feedback/feedbackRoute.ts';
import { sections, shapeOf } from './places.ts';

interface SiteFooterProps {
  address: string;
  /** The map or the list, whichever the player used last. */
  bugHuntHref: string;
  /** The player has an interview plan to go back to. */
  hasPlan: boolean;
}

type FooterLink = readonly [name: string, href: string];

const [bugHunt, incidents, labs, learn, progress] = sections;

/**
 * The end of a page, with a link to every section. The map does without. A workspace keeps to the
 * work, except for the way back to the plan it was opened from.
 */
export function SiteFooter({ address, bugHuntHref, hasPlan }: SiteFooterProps) {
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
        <div className="site-footer__site">
          <div>
            <p className="site-footer__name">Debuggery</p>
            <p>Practice for reading, debugging, designing and reviewing code.</p>
          </div>
          <nav aria-label="Footer">
            <LinkGroup
              title="Practice"
              links={[
                [bugHunt.name, bugHuntHref],
                [incidents.name, incidents.href],
                ['Code review', reviewsHref],
                [labs.name, labs.href],
                ['Problems', problemsHref],
              ]}
            />
            <LinkGroup
              title={learn.name}
              links={[
                ['Lessons', learn.href],
                ['Data structures and algorithms', topicsHref('dsa')],
                ['Interview practice', interviewPracticeHref],
              ]}
            />
            <LinkGroup
              title="More"
              links={[
                [progress.name, progress.href],
                ['Feedback', feedbackHref(address)],
                ['Privacy', privacyHref],
              ]}
            />
          </nav>
        </div>
      )}
    </footer>
  );
}

function LinkGroup({ title, links }: { title: string; links: readonly FooterLink[] }) {
  return (
    <div>
      <h2>{title}</h2>
      <ul>
        {links.map(([name, href]) => (
          <li key={name}>
            <a href={href}>{name}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

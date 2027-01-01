import { homeHref, levelHref } from '../addresses/hrefs.ts';
import type { LevelSummary } from '../levels/recording.ts';
import { travelHandlers, type StarLinks } from './starLinks.ts';

interface WelcomeProps {
  firstLevel: LevelSummary;
  links: StarLinks;
}

/** What Debuggery is and where to begin, for someone who hasn't solved anything yet. */
export function Welcome({ firstLevel, links }: WelcomeProps) {
  return (
    <>
      <h1 tabIndex={-1}>Find the bug</h1>
      <p className="star-index__intro">
        Every star here is a small program with a bug like the ones you meet at work. Read the code,
        select the line that’s wrong and choose the fix. It’s free, with a GitHub or Google account.
      </p>
      <a
        className="button welcome__start"
        href={levelHref(firstLevel.id)}
        {...travelHandlers(firstLevel.id, links)}
      >
        Start with an easy one →
      </a>
      <a className="welcome__explain" href={homeHref}>
        See how it works
      </a>
    </>
  );
}

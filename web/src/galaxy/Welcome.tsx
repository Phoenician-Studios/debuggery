import { levelHref } from '../bug-hunt/useHashRoute.ts';
import type { LevelSummary } from '../levels/recording.ts';
import { lessonsHref, problemsHref } from '../practice/practiceRoute.ts';
import { travelHandlers, type StarLinks } from './starLinks.ts';

interface WelcomeProps {
  firstLevel: LevelSummary;
  links: StarLinks;
}

/** What Debuggery is and where to begin, for someone who hasn't solved anything yet. */
export function Welcome({ firstLevel, links }: WelcomeProps) {
  return (
    <>
      <h1>Find the bug</h1>
      <p className="star-index__intro">
        Every star here is a small program with a bug like the ones you meet at work. Read the code,
        click the line that’s wrong and choose the fix. You don’t need an account.
      </p>
      <a
        className="button welcome__start"
        href={levelHref(firstLevel.id)}
        {...travelHandlers(firstLevel.id, links)}
      >
        Start with an easy one →
      </a>
      <p className="welcome__others">
        You can also <a href={problemsHref}>write code</a> against tests, or{' '}
        <a href={lessonsHref}>read a lesson</a> first.
      </p>
    </>
  );
}

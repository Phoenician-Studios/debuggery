import { firstLevelId } from '../bug-hunt/catalog.ts';
import { incidentHref, levelHref, universeHref } from '../bug-hunt/useHashRoute.ts';
import { progressHref } from '../menu/places.ts';
import { interviewPlanHref } from '../practice/practiceRoute.ts';
import type { WhereYouAre } from './whereYouAre.ts';

interface HeroActionsProps {
  where: WhereYouAre;
  hasPlan: boolean;
}

/** The two buttons at the top of the home page. The first is what this visitor most likely came for. */
export function HeroActions({
  where: { solvedBugs, next, nextIncident },
  hasPlan,
}: HeroActionsProps) {
  const isReturning = solvedBugs > 0;
  if (hasPlan) {
    return (
      <>
        <a className="button" href={interviewPlanHref}>
          Continue your plan →
        </a>
        {isReturning ? <NextBug next={next} isQuiet /> : <EasyBug isQuiet />}
      </>
    );
  }
  if (isReturning) {
    return (
      <>
        <NextBug next={next} />
        <a className="button button--quiet" href={progressHref}>
          See your progress
        </a>
      </>
    );
  }
  return (
    <>
      <EasyBug />
      {nextIncident && (
        <a className="button button--quiet" href={incidentHref(nextIncident.id)}>
          Try {nextIncident.difficulty === 'easy' ? 'an easy' : `a ${nextIncident.difficulty}`}{' '}
          incident
        </a>
      )}
    </>
  );
}

function EasyBug({ isQuiet = false }: { isQuiet?: boolean }) {
  return (
    <a className={buttonClass(isQuiet)} href={levelHref(firstLevelId)}>
      Start with an easy bug →
    </a>
  );
}

interface NextBugProps {
  next: WhereYouAre['next'];
  isQuiet?: boolean;
}

export function NextBug({ next, isQuiet = false }: NextBugProps) {
  return next ? (
    <a className={buttonClass(isQuiet)} href={levelHref(next.id)}>
      Next bug: {next.title}&nbsp;→
    </a>
  ) : (
    <a className={buttonClass(isQuiet)} href={universeHref}>
      Back to the map →
    </a>
  );
}

function buttonClass(isQuiet: boolean): string {
  return isQuiet ? 'button button--quiet' : 'button';
}

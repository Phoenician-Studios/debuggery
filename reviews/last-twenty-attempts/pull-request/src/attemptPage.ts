import { comparedAttempt, isClimbed, type Attempt, type AttemptLog } from './attemptLog.ts';
import { routeLine, type Route } from './route.ts';

/** The page of a route: how it's going, the latest attempt, and the one beside it. */
export function attemptPage(route: Route, log: AttemptLog): string[] {
  const latest = log.attempts.at(-1);
  const compared = comparedAttempt(log);
  return [
    `${routeLine(route)}${isClimbed(log) ? ', climbed' : ''}`,
    ...(latest ? [`Latest: ${attemptLine(latest)}`] : ['No attempts yet']),
    ...(compared ? [`Compared with: ${attemptLine(compared)}`] : []),
  ];
}

function attemptLine({ number, day, holds, reachedTop }: Attempt): string {
  return `#${number}, ${day}, ${reachedTop ? 'the top' : `hold ${holds}`}`;
}

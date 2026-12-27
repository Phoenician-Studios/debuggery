import type { RushNames } from './lab.ts';
import type { Rush } from './session.ts';

/** What the button that starts a run says. */
export function runButton(rush: Rush, { any, second }: RushNames): string {
  if (rush === 'first') return `Run the ${any}`;
  return rush === 'second' ? `Run the ${second}` : 'Run your own crowd';
}

/** Goes before how many targets were met. */
export function resultHeading(rush: Rush, { any, second }: RushNames): string {
  if (rush === 'first') return `How the ${any} went`;
  return rush === 'second' ? `The ${second}` : 'Your own crowd';
}

interface LastRun {
  rush: Rush;
  isPassed: boolean;
  /** The design has changed since. */
  isStale: boolean;
}

/** What to do after a run. */
export function whatNext({ rush, isPassed, isStale }: LastRun, rushes: RushNames): string {
  if (isStale) return 'You’ve changed the design since. Run it again to see the difference.';
  if (rush === 'first') {
    return isPassed
      ? `Your design is ready for the ${rushes.second}. It’s busier, and something will stop working.`
      : 'Find out why in the replay, then change the design and run it again.';
  }
  if (rush === 'second') {
    return isPassed
      ? `Your design survived the ${rushes.second} too. That’s the whole problem solved. Below the charts is how to think it through.`
      : `The ${rushes.first} went fine, and this one didn’t. Find out what changed, then repair the design.`;
  }
  const doesNotCount = 'A run with your own crowd doesn’t count toward solving the lab.';
  return isPassed
    ? `Your design can handle this crowd. Make it harder to find where it stops working. ${doesNotCount}`
    : `Your design missed a target with this crowd. Find out why in the replay. ${doesNotCount}`;
}

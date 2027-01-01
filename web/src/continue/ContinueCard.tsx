import { use } from 'react';
import { SignInContext } from '../account/signInContext.ts';
import { SignInWays } from '../account/SignInWays.tsx';
import { universeHref } from '../addresses/hrefs.ts';
import { SectionIcon } from '../menu/SectionIcon.tsx';
import { PlayAccessContext } from '../play-access/playAccessContext.ts';
import { isToSolve, type PickUp } from './pickUp.ts';

const labels: Record<PickUp['reason'], (section: string) => string> = {
  plan: (section) => section,
  'left off': (section) => `Where you left off in ${section}`,
  next: (section) => `Next in ${section}`,
};

interface ContinueCardProps {
  /** What to go on with, the likeliest first. */
  pickUps: readonly PickUp[];
  /** The player hasn't started anything yet. */
  isNew: boolean;
}

/** What to go on with, and why it's this one. */
export function ContinueCard({ pickUps: [first, second], isNew }: ContinueCardProps) {
  const signIn = use(SignInContext);
  const takesAccount = use(PlayAccessContext) === 'sign-in';
  if (!first) {
    return (
      <section className="continue" aria-labelledby="continue-heading">
        <h2 id="continue-heading">You’ve finished everything.</h2>
        <a className="button" href={universeHref}>
          Back to the map →
        </a>
      </section>
    );
  }
  return (
    <section className="continue" aria-labelledby="continue-heading">
      <p className="continue__label">
        <SectionIcon section={first.icon} />
        {isNew ? 'Start here' : labels[first.reason](first.section)}
      </p>
      <h2 id="continue-heading">{first.title}</h2>
      {takesAccount && signIn && isToSolve(first) ? (
        <div className="continue__sign-in">
          <p>
            Sign in to {first.reason === 'next' ? 'start' : 'go on'}. It’s free, and the first time
            creates your account.
          </p>
          <SignInWays providers={signIn.providers} address={first.href} />
        </div>
      ) : (
        <a className="button" href={first.href}>
          {first.reason === 'next' ? 'Start' : 'Continue'}
          <span className="visually-hidden">: {first.title}</span> →
        </a>
      )}
      {second && (
        <p className="continue__second">
          {labels[second.reason](second.section)}: <a href={second.href}>{second.title}</a>
        </p>
      )}
    </section>
  );
}

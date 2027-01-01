import { use } from 'react';
import { SignInContext } from '../account/signInContext.ts';
import { SignInWays } from '../account/SignInWays.tsx';
import { privacyHref } from '../addresses/hrefs.ts';
import { readProgress } from '../progress-sync/browserProgress.ts';
import type { KeyValueStore } from '../storage/store.ts';
import type { ClosedReason } from './playAccess.ts';
import './closed-work.css';

interface ClosedWorkProps {
  reason: ClosedReason;
  store: KeyValueStore;
}

/** Takes the place of the work for somebody who can't play. */
export function ClosedWork({ reason, store }: ClosedWorkProps) {
  const signIn = use(SignInContext);
  if (reason === 'blocked') {
    return <p className="closed-work">You can’t play while your account is blocked.</p>;
  }
  return (
    <section className="closed-work" aria-labelledby="closed-work-heading">
      <h2 id="closed-work-heading">Sign in to play</h2>
      <p>
        Playing takes an account. It’s free, it saves your progress, and the first time you sign in
        creates it.
        {hasSolved(store) && ' What you’ve solved in this browser is added to it.'}
      </p>
      {signIn && <SignInWays providers={signIn.providers} address={signIn.address} />}
      <p className="closed-work__end">
        <a href={privacyHref}>What we store</a>
      </p>
    </section>
  );
}

/** Whether this browser has something that an account would keep. */
function hasSolved(store: KeyValueStore): boolean {
  const { bestScores, solvedProblems } = readProgress(store);
  return Object.keys(bestScores).length + solvedProblems.length > 0;
}

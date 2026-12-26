import { useEffect, useState } from 'react';
import { privacyHref } from '../bug-hunt/useHashRoute.ts';
import { accountHref } from '../menu/places.ts';
import type { Account } from '../progress-sync/useAccount.ts';
import { saveStatusText } from './saveStatusText.ts';
import { SignInButtons } from './SignInButtons.tsx';
import { parseSignInProblem, signInProblemText } from './signInProblem.ts';

interface AccountPanelProps {
  account: Pick<Account, 'session' | 'saveStatus'>;
}

/** Whether progress is saved, or the way to sign in. Shows nothing on a site that can't sign people in. */
export function AccountPanel({ account: { session, saveStatus } }: AccountPanelProps) {
  const [signInProblem] = useState(() => {
    const problem = parseSignInProblem(window.location.search);
    return problem && signInProblemText[problem];
  });

  useEffect(() => {
    // The message has been read from the address, and reloading shouldn't bring it back.
    if (parseSignInProblem(window.location.search)) {
      window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    }
  }, []);

  return (
    <div className="account">
      {signInProblem && (
        <p className="account__message" role="status">
          {signInProblem}
        </p>
      )}
      {session?.player && (
        <p className="account__note">
          {saveStatusText[saveStatus]} <a href={accountHref}>Your account</a>
        </p>
      )}
      {session && session.signInWith.length > 0 && !session.player && (
        <>
          <SignInButtons providers={session.signInWith} />
          <p className="account__note">
            Saves your progress, so you can play on any device.{' '}
            <a href={privacyHref}>What we store</a>
          </p>
        </>
      )}
    </div>
  );
}

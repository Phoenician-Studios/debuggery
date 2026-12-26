import { useEffect, useState } from 'react';
import { privacyHref } from '../bug-hunt/useHashRoute.ts';
import type { Account, SaveStatus } from '../progress-sync/useAccount.ts';
import { FocusedStatus } from './FocusedStatus.tsx';
import { SignInButtons } from './SignInButtons.tsx';
import { parseSignInProblem, signInProblemText } from './signInProblem.ts';
import { useSignOut } from './useSignOut.ts';

const saveStatusText: Record<SaveStatus, string> = {
  saving: 'Saving your progress…',
  saved: 'Your progress is saved.',
  waiting:
    'Your progress isn’t saved to your account yet. It’s safe in this browser, and we’ll try again when you’re back online or solve something.',
};

interface AccountPanelProps {
  account: Pick<Account, 'session' | 'saveStatus' | 'signOut'>;
}

/** Signing in and out. Shows nothing on a site that can't sign people in. */
export function AccountPanel({ account: { session, saveStatus, signOut } }: AccountPanelProps) {
  const [signInProblem] = useState(() => parseSignInProblem(window.location.search));
  const { isSigningOut, spokenMessage, failureMessage, handleSignOut } = useSignOut(signOut);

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
          {signInProblemText[signInProblem]}
        </p>
      )}
      <FocusedStatus text={spokenMessage} className="visually-hidden" />
      {session?.player && (
        <>
          <FocusedStatus text={failureMessage} className="account__message" />
          <p className="account__player">
            <span>
              Signed in as <strong>{session.player.username}</strong>
            </span>
            <button
              type="button"
              className="text-button"
              disabled={isSigningOut}
              onClick={() => void handleSignOut()}
            >
              Sign out
            </button>
          </p>
          <p className="account__note">
            {saveStatusText[saveStatus]} <a href={privacyHref}>What we store</a>
          </p>
        </>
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

import { useEffect, useRef, useState } from 'react';
import { privacyHref } from '../bug-hunt/useHashRoute.ts';
import type { Account, SaveStatus } from '../progress-sync/useAccount.ts';
import { parseSignInProblem, signInProblemText } from './signInProblem.ts';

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
  const [message, setMessage] = useState(() => {
    const problem = parseSignInProblem(window.location.search);
    return problem && signInProblemText[problem];
  });
  const [isSigningOut, setIsSigningOut] = useState(false);
  const messageRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    // The message has been read from the address, and reloading shouldn't bring it back.
    if (parseSignInProblem(window.location.search)) {
      window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    }
  }, []);

  async function handleSignOut() {
    setIsSigningOut(true);
    const isSignedOut = await signOut();
    setIsSigningOut(false);
    setMessage(
      isSignedOut ? 'You’re signed out.' : 'Signing out didn’t work. Check your connection.',
    );
    // The button that had focus may be gone, so the message takes it.
    messageRef.current?.focus();
  }

  return (
    <div className="account">
      <p ref={messageRef} className="account__message" role="status" tabIndex={-1}>
        {message}
      </p>
      {session?.player && (
        <>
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
      {session?.signInAvailable && !session.player && (
        // A form, because signing in leaves the page for GitHub.
        <form method="post" action="/api/sign-in">
          <button type="submit" className="button button--quiet">
            Sign in with GitHub
          </button>
          <p className="account__note">
            Saves your progress, so you can play on any device.{' '}
            <a href={privacyHref}>What we store</a>
          </p>
        </form>
      )}
    </div>
  );
}

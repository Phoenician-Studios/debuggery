import { useEffect, useRef, useState } from 'react';
import { fetchSession, noSession, signOut, type Session } from './session.ts';
import { parseSignInProblem, signInProblemText } from './signInProblem.ts';

/** Signing in and out. Shows nothing on a site that can't sign people in. */
export function AccountPanel() {
  const [session, setSession] = useState<Session>(noSession);
  const [message, setMessage] = useState(() => {
    const problem = parseSignInProblem(window.location.search);
    return problem && signInProblemText[problem];
  });
  const [isSigningOut, setIsSigningOut] = useState(false);
  const messageRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    let isCurrent = true;
    void fetchSession().then((found) => {
      if (isCurrent) setSession(found);
    });
    return () => {
      isCurrent = false;
    };
  }, []);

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
    if (isSignedOut) setSession({ ...session, player: null });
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
      {session.player && (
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
      )}
      {session.signInAvailable && !session.player && (
        // A form, because signing in leaves the page for GitHub.
        <form method="post" action="/api/sign-in">
          <button type="submit" className="button button--quiet">
            Sign in with GitHub
          </button>
        </form>
      )}
    </div>
  );
}

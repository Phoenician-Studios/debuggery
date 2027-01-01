import { useEffect, useState, type ReactNode } from 'react';
import type { Session } from './session.ts';
import { isFailedSignIn } from './isFailedSignIn.ts';
import { SignInContext } from './signInContext.ts';
import { SignInDialog } from './SignInDialog.tsx';

interface SignInProviderProps {
  /** The page to come back to. */
  address: string;
  session: Session | null;
  children: ReactNode;
}

/** Holds the one sign-in dialog, which any `SignInButton` inside can open. */
export function SignInProvider({ address, session, children }: SignInProviderProps) {
  // The build writes lessons without a browser, and nobody has tried to sign in there.
  const [dialog, setDialog] = useState<'closed' | 'open' | 'open after failing'>(() =>
    typeof window !== 'undefined' && isFailedSignIn(window.location.search)
      ? 'open after failing'
      : 'closed',
  );
  const isOffered = session !== null && !session.player && session.signInWith.length > 0;

  useEffect(() => {
    // The word that it failed has been read, and reloading the page shouldn't bring it back.
    const { search, pathname, hash } = window.location;
    if (isFailedSignIn(search)) {
      window.history.replaceState(window.history.state, '', pathname + hash);
    }
  }, []);

  return (
    <SignInContext
      value={
        isOffered ? { open: () => setDialog('open'), providers: session.signInWith, address } : null
      }
    >
      {children}
      {isOffered && dialog !== 'closed' && (
        <SignInDialog
          providers={session.signInWith}
          address={address}
          hasFailed={dialog === 'open after failing'}
          onClose={() => setDialog('closed')}
        />
      )}
    </SignInContext>
  );
}

import { useState } from 'react';
import type { Account } from '../progress-sync/useAccount.ts';

interface SignOut {
  isSigningOut: boolean;
  /** For screen readers only. On the page, the name of who was signed in is gone. */
  spokenMessage: string | null;
  /** For everybody, because the page looks the same as before. */
  failureMessage: string | null;
  handleSignOut: () => Promise<void>;
  clearFailure: () => void;
}

/** Signs the player out and says how it went. */
export function useSignOut(signOut: Account['signOut']): SignOut {
  const [status, setStatus] = useState<'signing-out' | 'done' | 'failed' | null>(null);

  async function handleSignOut() {
    setStatus('signing-out');
    setStatus((await signOut()) ? 'done' : 'failed');
  }

  return {
    isSigningOut: status === 'signing-out',
    spokenMessage: status === 'done' ? 'You’re signed out.' : null,
    failureMessage:
      status === 'failed' ? 'Signing out didn’t work. Check your connection and try again.' : null,
    handleSignOut,
    clearFailure: () => setStatus((current) => (current === 'failed' ? null : current)),
  };
}

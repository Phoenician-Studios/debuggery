import { useState } from 'react';
import type { AccountMessage } from './FocusedStatus.tsx';

/** What to say about a request, whichever way it went. */
interface Outcome {
  done: AccountMessage;
  failed: AccountMessage;
}

export const signOutOutcome: Outcome = {
  // The name is gone and there's a way to sign in again, so the page has said it already.
  done: { text: 'You’re signed out.', isForScreenReaders: true },
  failed: { text: 'Signing out didn’t work. Check your connection and try again.' },
};

export const signOutEverywhereOutcome: Outcome = {
  // Nothing on this page shows what happened in the other browsers.
  done: { text: 'You’re signed out everywhere. Your progress is still in this browser.' },
  failed: signOutOutcome.failed,
};

export const deleteOutcome: Outcome = {
  done: { text: 'Your account is deleted. Your progress is still in this browser.' },
  failed: { text: 'We couldn’t delete your account. Check your connection and try again.' },
};

interface AccountRequest {
  isRunning: boolean;
  /** How the last one went, or null when there's nothing to say. */
  message: AccountMessage | null;
  /** Sends a request, which resolves to whether it worked. */
  run: (request: () => Promise<boolean>, outcome: Outcome) => Promise<void>;
  clearMessage: () => void;
}

/** Sends a request that can sign the player out, and says how it went. */
export function useAccountRequest(): AccountRequest {
  const [isRunning, setIsRunning] = useState(false);
  const [message, setMessage] = useState<AccountMessage | null>(null);

  async function run(request: () => Promise<boolean>, outcome: Outcome) {
    setIsRunning(true);
    setMessage(null);
    const isDone = await request();
    setIsRunning(false);
    setMessage(isDone ? outcome.done : outcome.failed);
  }

  return { isRunning, message, run, clearMessage: () => setMessage(null) };
}

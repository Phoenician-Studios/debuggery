import { useRef, useState, type RefObject } from 'react';
import type { Account } from '../progress-sync/useAccount.ts';

interface SignOut {
  isSigningOut: boolean;
  /** How it went, or null when there's nothing to say. */
  message: string | null;
  /** Goes on the element that shows the message. It has to be there before the player signs out. */
  messageRef: RefObject<HTMLParagraphElement | null>;
  handleSignOut: () => Promise<void>;
  clearMessage: () => void;
}

/** Signs the player out and says how it went. */
export function useSignOut(
  signOut: Account['signOut'],
  firstMessage: () => string | null = () => null,
): SignOut {
  const [message, setMessage] = useState(firstMessage);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const messageRef = useRef<HTMLParagraphElement>(null);

  async function handleSignOut() {
    setIsSigningOut(true);
    const isSignedOut = await signOut();
    setIsSigningOut(false);
    setMessage(
      isSignedOut
        ? 'You’re signed out. Your progress is still in this browser.'
        : 'Signing out didn’t work. Check your connection and try again.',
    );
    // The button that had focus may be gone, so the message takes it.
    messageRef.current?.focus();
  }

  return {
    isSigningOut,
    message,
    messageRef,
    handleSignOut,
    clearMessage: () => setMessage(null),
  };
}

import { signOutOutcome, type Outcome } from './useAccountRequest.ts';

// Apart from the one for signing out, because the header has that too and is on every page.

export const saveProfileOutcome: Outcome = {
  done: { text: 'Your name and avatar are saved.' },
  failed: {
    text: 'We couldn’t save your name and avatar. Check that you’re online and signed in, and try again.',
  },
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

import type { SaveStatus } from './useAccount.ts';

export const saveStatusText: Record<SaveStatus, string> = {
  saving: 'Saving your progress…',
  saved: 'Your progress is saved.',
  waiting:
    'Your progress isn’t saved to your account yet. It’s safe in this browser, and we’ll try again when you’re back online or solve something.',
  limited: 'Nothing new is saved to your account.',
};

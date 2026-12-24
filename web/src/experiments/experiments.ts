import type { ComponentType } from 'react';

/** The experiments that a lesson's text can ask for by name. Each one is a file of its own. */
export const experiments: Readonly<Record<string, () => Promise<ComponentType>>> = {
  'retry-storm': () => import('./retry-storm/RetryStorm.tsx').then((file) => file.RetryStorm),
  'retry-waits': () => import('./retry-waits/RetryWaits.tsx').then((file) => file.RetryWaits),
};

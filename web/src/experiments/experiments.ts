import type { ComponentType } from 'react';

/** The experiments that a lesson's text can ask for by name. Each one is a file of its own. */
export const experiments: Readonly<Record<string, () => Promise<ComponentType>>> = {
  'add-shard': () => import('./add-shard/AddShard.tsx').then((file) => file.AddShard),
  'connection-pool': () =>
    import('./connection-pool/ConnectionPool.tsx').then((file) => file.ConnectionPool),
  'lost-updates': () => import('./lost-updates/LostUpdates.tsx').then((file) => file.LostUpdates),
  'rate-limits': () => import('./rate-limits/RateLimits.tsx').then((file) => file.RateLimits),
  'read-replica': () => import('./read-replica/ReadReplica.tsx').then((file) => file.ReadReplica),
  'retry-storm': () => import('./retry-storm/RetryStorm.tsx').then((file) => file.RetryStorm),
  'retry-waits': () => import('./retry-waits/RetryWaits.tsx').then((file) => file.RetryWaits),
};

/**
 * What we ask of the platform that runs our servers.
 *
 * A release replaces them one at a time. The platform starts a new server and waits until /ready
 * responds. Then it takes an old one off the load balancer's list and sends it SIGTERM.
 */
export const platform = {
  servers: 3,

  /** How often it asks a new server whether it's ready. */
  readyCheckEveryMs: 1_000,

  /** How long an old server may take to stop. After that, the platform ends it with SIGKILL. */
  gracePeriodMs: 60_000,
};

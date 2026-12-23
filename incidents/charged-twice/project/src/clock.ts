/** Time, as the shop sees it. Tests and the recording pass one they can wind forward. */
export interface Clock {
  now(): Date;
  sleep(ms: number): Promise<void>;
  /** Rejects with TimedOut if the promise takes longer than this. It doesn't cancel the work. */
  withTimeout<T>(promise: Promise<T>, ms: number): Promise<T>;
}

export class TimedOut extends Error {}

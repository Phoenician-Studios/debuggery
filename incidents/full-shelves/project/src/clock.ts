/** Time, as the shop sees it. Tests and the recording pass one they can wind forward. */
export interface Clock {
  now(): Date;
  sleep(ms: number): Promise<void>;
}

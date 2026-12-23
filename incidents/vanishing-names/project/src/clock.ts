export interface Clock {
  now(): Date;
  /** Runs the work again and again, this far apart, until the returned function is called. */
  every(ms: number, work: () => Promise<void>): () => void;
}

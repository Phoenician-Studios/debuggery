export interface RetryOptions {
  attempts: number;
  delayMs: number;
}

export async function retry<T>(send: () => Promise<T>, options: RetryOptions): Promise<T> {
  throw new Error('Not written yet');
}

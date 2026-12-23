export interface RetryOptions {
  attempts: number;
  delayMs: number;
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function retry<T>(
  send: () => Promise<T>,
  { attempts, delayMs }: RetryOptions,
): Promise<T> {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await send();
    } catch {
      if (attempt < attempts) await pause(delayMs * 2 ** (attempt - 1));
    }
  }
  return undefined as T;
}

interface Window {
  startedAt: number;
  count: number;
}

/**
 * Lets each API key make at most `limit` requests in any `windowMs`
 * milliseconds. Callers pass the current time so tests can control the clock.
 */
export class RateLimiter {
  private readonly windows = new Map<string, Window>();
  private readonly limit: number;
  private readonly windowMs: number;

  constructor(limit: number, windowMs: number) {
    this.limit = limit;
    this.windowMs = windowMs;
  }

  allow(apiKey: string, now: number): boolean {
    let window = this.windows.get(apiKey);
    if (!window || now - window.startedAt >= this.windowMs) {
      window = { startedAt: now, count: 0 };
      this.windows.set(apiKey, window);
    }
    if (window.count >= this.limit) return false;
    window.count++;
    return true;
  }
}

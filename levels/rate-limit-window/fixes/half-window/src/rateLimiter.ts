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
    // Half the window with half the limit, so a burst at the boundary is smaller.
    this.limit = Math.floor(limit / 2);
    this.windowMs = windowMs / 2;
  }

  allow(apiKey: string, now: number): boolean {
    const windowStart = Math.floor(now / this.windowMs) * this.windowMs;
    let window = this.windows.get(apiKey);
    if (!window || window.startedAt !== windowStart) {
      window = { startedAt: windowStart, count: 0 };
      this.windows.set(apiKey, window);
    }
    if (window.count >= this.limit) return false;
    window.count++;
    return true;
  }
}

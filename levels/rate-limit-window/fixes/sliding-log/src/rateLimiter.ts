/**
 * Lets each API key make at most `limit` requests in any `windowMs`
 * milliseconds. Callers pass the current time so tests can control the clock.
 */
export class RateLimiter {
  private readonly allowedAt = new Map<string, number[]>();
  private readonly limit: number;
  private readonly windowMs: number;

  constructor(limit: number, windowMs: number) {
    this.limit = limit;
    this.windowMs = windowMs;
  }

  allow(apiKey: string, now: number): boolean {
    const recent = (this.allowedAt.get(apiKey) ?? []).filter((t) => t > now - this.windowMs);
    this.allowedAt.set(apiKey, recent);
    if (recent.length >= this.limit) return false;
    recent.push(now);
    return true;
  }
}

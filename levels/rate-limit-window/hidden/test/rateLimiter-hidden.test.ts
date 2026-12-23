import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RateLimiter } from '../src/rateLimiter.ts';

/** The most requests allowed inside any span of windowMs. */
function busiestSpan(allowedAt: number[], windowMs: number): number {
  return Math.max(
    0,
    ...allowedAt.map((start) => allowedAt.filter((t) => t >= start && t < start + windowMs).length),
  );
}

test('a burst after one early request is still capped', () => {
  const limiter = new RateLimiter(5, 1000);
  const sentAt = [0, 950, 960, 970, 980, 1000, 1010, 1020, 1030, 1040];
  const allowed = sentAt.filter((now) => limiter.allow('key-early', now));
  assert.ok(busiestSpan(allowed, 1000) <= 5, `let through ${allowed.join(', ')}`);
});

test('steady traffic under the limit is never refused', () => {
  const limiter = new RateLimiter(5, 1000);
  for (let now = 0; now < 5000; now += 200) {
    assert.equal(limiter.allow('key-steady', now), true, `refused at ${now} ms`);
  }
});

test('the limit comes back once the window has passed', () => {
  const limiter = new RateLimiter(2, 1000);
  assert.equal(limiter.allow('key-wait', 100), true);
  assert.equal(limiter.allow('key-wait', 200), true);
  assert.equal(limiter.allow('key-wait', 300), false);
  assert.equal(limiter.allow('key-wait', 1100), true);
  assert.equal(limiter.allow('key-wait', 1150), false);
  assert.equal(limiter.allow('key-wait', 1200), true);
});

test('each key has its own limit', () => {
  const limiter = new RateLimiter(1, 1000);
  assert.equal(limiter.allow('key-a', 10), true);
  assert.equal(limiter.allow('key-b', 10), true);
  assert.equal(limiter.allow('key-a', 20), false);
});

test('a random burst never goes over the limit in any one-second span', () => {
  const limiter = new RateLimiter(3, 1000);
  const sentAt = [5, 400, 990, 995, 1001, 1500, 1985, 1990, 2002, 2003, 2999, 3000];
  const allowed = sentAt.filter((now) => limiter.allow('key-random', now));
  assert.ok(busiestSpan(allowed, 1000) <= 3, `let through ${allowed.join(', ')}`);
});

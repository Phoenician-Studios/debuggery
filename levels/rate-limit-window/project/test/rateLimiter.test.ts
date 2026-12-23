import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RateLimiter } from '../src/rateLimiter.ts';

test('a key never gets more than 5 requests through in one second', () => {
  const limiter = new RateLimiter(5, 1000);
  const sentAt = [900, 920, 940, 960, 980, 1000, 1020, 1040, 1060, 1080];

  const allowed = sentAt.filter((now) => limiter.allow('key-orchard', now));

  assert.equal(allowed.length, 5, `let through requests at ${allowed.join(', ')} ms`);
});

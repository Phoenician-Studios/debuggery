import assert from 'node:assert/strict';
import { test } from 'node:test';
import { retry } from './solution.ts';

test('keeps trying until a request succeeds', async () => {
  let calls = 0;
  const fetchForecast = async () => {
    calls += 1;
    if (calls < 3) throw new Error('Service unavailable');
    return 'sunny';
  };

  assert.equal(await retry(fetchForecast, { attempts: 5, delayMs: 1 }), 'sunny');
  assert.equal(calls, 3);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nextDeparture } from './solution.ts';

test('a departure at that very minute counts', () => {
  assert.equal(nextDeparture([15, 30, 45, 60], 30), 30);
  assert.equal(nextDeparture([15, 30, 45, 60], 60), 60);
  assert.equal(nextDeparture([20, 20, 20, 50], 20), 20);
});

test('works for an empty list and a list of one', () => {
  assert.equal(nextDeparture([], 5), undefined);
  assert.equal(nextDeparture([10], 5), 10);
  assert.equal(nextDeparture([10], 10), 10);
  assert.equal(nextDeparture([10], 11), undefined);
});

test('finds every departure, wherever it is in the list', () => {
  const departures = Array.from({ length: 33 }, (_, i) => i * 10);
  for (const departure of departures) {
    assert.equal(nextDeparture(departures, departure), departure);
    assert.equal(nextDeparture(departures, departure - 1), departure);
  }
});

test('looks at only a few departures', () => {
  let looks = 0;
  const departures = new Proxy(
    Array.from({ length: 1000 }, (_, i) => i),
    {
      get(list, key, receiver) {
        if (typeof key === 'string' && /^\d+$/.test(key)) looks += 1;
        return Reflect.get(list, key, receiver);
      },
    },
  );
  assert.equal(nextDeparture(departures, 700), 700);
  assert.ok(looks <= 30, `looked at ${looks} departures`);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readForecast } from './solution.ts';

test('returns a valid forecast', () => {
  const forecast = { city: 'Porto', days: [{ date: '2027-05-01', high: 21, rain: 3 }] };
  assert.deepEqual(readForecast(forecast), forecast);
});

test('says which field is wrong', () => {
  const days = [
    { date: '2027-05-01', high: 21 },
    { date: '2027-05-02', high: '19' },
  ];
  assert.throws(() => readForecast({ city: 'Porto', days }), {
    message: 'days[1].high should be a number',
  });
});

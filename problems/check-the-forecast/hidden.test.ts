import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readForecast } from './solution.ts';

test('0 degrees is a fine temperature', () => {
  const forecast = { city: 'Oslo', days: [{ date: '2027-01-01', high: 0, rain: 0 }] };
  assert.deepEqual(readForecast(forecast), forecast);
});

test('rain may be missing, and is a number when it is there', () => {
  const day = { date: '2027-05-01', high: 21 };
  const read = readForecast({ city: 'Porto', days: [day] });
  assert.deepEqual(read.days, [day]);
  assert.throws(() => readForecast({ city: 'Porto', days: [{ ...day, rain: 'a lot' }] }), {
    message: 'days[0].rain should be a number',
  });
});

test("refuses an answer that isn't an object", () => {
  for (const data of [null, undefined, 'oops', []]) {
    assert.throws(() => readForecast(data), { message: 'forecast should be an object' });
  }
});

test("refuses days that aren't an array, or a day that isn't an object", () => {
  for (const days of [undefined, null, {}, 'Monday']) {
    assert.throws(() => readForecast({ city: 'Porto', days }), {
      message: 'days should be an array',
    });
  }
  assert.throws(() => readForecast({ city: 'Porto', days: [null] }), {
    message: 'days[0] should be an object',
  });
});

test('leaves out fields nobody asked for', () => {
  const day = { date: '2027-05-01', high: 21, advert: 'Buy an umbrella' };
  assert.deepEqual(readForecast({ city: 'Porto', days: [day], token: 'abc' }), {
    city: 'Porto',
    days: [{ date: '2027-05-01', high: 21 }],
  });
});

test('an empty array of days is fine', () => {
  assert.deepEqual(readForecast({ city: 'Porto', days: [] }), { city: 'Porto', days: [] });
});

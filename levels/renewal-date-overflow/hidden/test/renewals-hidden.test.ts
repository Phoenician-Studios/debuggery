import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addMonths, renewalSchedule } from '../src/renewals.ts';

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);
const iso = (date: Date) => date.toISOString().slice(0, 10);

test('in a leap year, the end of January renews on 29 February', () => {
  assert.equal(iso(addMonths(day('2028-01-31'), 1)), '2028-02-29');
});

test('the end of a 31-day month renews at the end of a 30-day one', () => {
  assert.equal(iso(addMonths(day('2027-03-31'), 1)), '2027-04-30');
  assert.equal(iso(addMonths(day('2027-08-31'), 1)), '2027-09-30');
});

test('a short month on the way does not pull later renewals back', () => {
  assert.deepEqual(renewalSchedule(day('2027-01-31'), 4).map(iso), [
    '2027-02-28',
    '2027-03-31',
    '2027-04-30',
    '2027-05-31',
  ]);
});

test('a day that every month has stays the same', () => {
  assert.deepEqual(renewalSchedule(day('2027-11-15'), 3).map(iso), [
    '2027-12-15',
    '2028-01-15',
    '2028-02-15',
  ]);
});

test('counting across a new year lands in the right month', () => {
  assert.equal(iso(addMonths(day('2027-12-31'), 2)), '2028-02-29');
  assert.equal(iso(addMonths(day('2028-02-29'), 12)), '2029-02-28');
});

test('the date it starts from is left alone', () => {
  const started = day('2027-01-31');
  addMonths(started, 1);
  assert.equal(iso(started), '2027-01-31');
});

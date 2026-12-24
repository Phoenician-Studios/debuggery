import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addMonths } from '../src/renewals.ts';

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);
const iso = (date: Date) => date.toISOString().slice(0, 10);

test('a plan that started on January 31 renews at the end of February', () => {
  assert.equal(iso(addMonths(day('2027-01-31'), 1)), '2027-02-28');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { welcome } from '../src/bookingPage.js';
import { openTestPool } from '../support/testPool.js';

const settings = { LANES: '6' };

test('anyone can book a free lane', () => {
  const { start, lanes } = openTestPool();
  start(settings).book({ id: 'R-1', lane: 2, hour: '17:00' });
  assert.equal(lanes.bookings.length, 1);
});

test('nobody gets a lane that is booked or does not exist', () => {
  const { start, lanes } = openTestPool();
  const desk = start(settings);
  desk.book({ id: 'R-1', lane: 2, hour: '17:00' });
  assert.match(desk.book({ id: 'R-2', lane: 2, hour: '17:00' }), /already booked/);
  assert.match(desk.book({ id: 'R-3', lane: 7, hour: '17:00' }), /no such lane/);
  assert.equal(lanes.bookings.length, 1);
});

test('at a swim meet only members can book', () => {
  const { start } = openTestPool();
  const desk = start({ ...settings, MEMBERS_ONLY: 'true' });
  assert.match(desk.book({ id: 'R-1', lane: 1, hour: '17:00' }), /members only/);
  assert.match(desk.book({ id: 'R-2', lane: 1, hour: '17:00', card: 'M-118' }), /See you/);
});

test('the booking page says how warm the water is', () => {
  assert.match(welcome({ poolName: 'Test Pool', waterTemperature: 27 }), /27 °C/);
});

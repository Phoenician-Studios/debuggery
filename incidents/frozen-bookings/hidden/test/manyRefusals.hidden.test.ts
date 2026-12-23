import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runOneWeek } from '../scenario/oneWeek.ts';
import { Bookings } from '../src/bookings.ts';
import { ConnectionPool } from '../src/connectionPool.ts';
import { SimulatedClock } from '../support/simulatedClock.ts';
import { openTestSportsHall, resultOf } from '../support/testSportsHall.ts';

const slot = { court: 'court-1', slot: 'Thu 18:00' };

test('the page still loads after many people wanted a slot that was taken', async () => {
  const { clock, startServer } = openTestSportsHall();
  const server = startServer();
  await resultOf(server.book({ ...slot, member: 'Aisha' }), clock);
  for (let refusal = 0; refusal < 60; refusal++) {
    void server.book({ ...slot, member: 'Bruno' }).catch(() => undefined);
    await clock.finish();
  }
  assert.deepEqual(await resultOf(server.showCourt('court-1'), clock), ['Thu 18:00']);
});

test('nobody waits for a connection when the week is replayed', async () => {
  const { lines } = await runOneWeek();
  assert.deepEqual(
    lines.filter(({ message }) => message === 'no free connection, waiting'),
    [],
  );
});

test('a query that fails does not cost a connection', async () => {
  const clock = new SimulatedClock('2026-12-07T06:00:00Z');
  const log = { info: () => {}, warn: () => {} };
  const connect = () => ({ query: () => Promise.reject(new Error('The database went away')) });
  const pool = new ConnectionPool({ connect, clock, log, size: 1 });
  await assert.rejects(new Bookings(pool, clock).book({ ...slot, member: 'Aisha' }));
  assert.equal(pool.free, 1);
});

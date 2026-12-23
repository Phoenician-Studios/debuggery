import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openTestSportsHall, resultOf } from '../support/testSportsHall.ts';

const slot = { court: 'court-1', slot: 'Thu 18:00' };

test('books a free slot, and the page shows it as taken', async () => {
  const { clock, startServer } = openTestSportsHall();
  const server = startServer();
  assert.equal(await resultOf(server.book({ ...slot, member: 'Aisha' }), clock), 'booked');
  assert.deepEqual(await resultOf(server.showCourt('court-1'), clock), ['Thu 18:00']);
});

test('nobody can book a slot that somebody else has', async () => {
  const { clock, db, startServer } = openTestSportsHall();
  const server = startServer();
  await resultOf(server.book({ ...slot, member: 'Aisha' }), clock);
  assert.equal(await resultOf(server.book({ ...slot, member: 'Bruno' }), clock), 'taken');
  assert.deepEqual(
    db
      .prepare('SELECT member FROM bookings')
      .all()
      .map(({ member }) => member),
    ['Aisha'],
  );
});

test('two people who want the same slot at once do not both get it', async () => {
  const { clock, startServer } = openTestSportsHall();
  const server = startServer();
  const both = Promise.all([
    server.book({ ...slot, member: 'Aisha' }),
    server.book({ ...slot, member: 'Bruno' }),
  ]);
  assert.deepEqual(await resultOf(both, clock), ['booked', 'taken']);
});

test('shows the page to more people than there are connections', async () => {
  const { clock, startServer } = openTestSportsHall();
  const server = startServer({ size: 2 });
  const pages = Promise.all(Array.from({ length: 7 }, () => server.showCourt('court-1')));
  assert.equal((await resultOf(pages, clock))?.length, 7);
});

import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { keepFresh } from '../src/refresh.ts';
import { stopPostgres } from '../support/testDatabase.ts';
import { openTestNetwork } from '../support/testNetwork.ts';

after(stopPostgres);

const mill = { id: 1, name: 'Mill', openedOn: '2026-01-05', carsPerDay: 10, chargers: 2 };
const quay = { ...mill, id: 2, name: 'Quay' };

async function openMill() {
  const network = await openTestNetwork('2026-06-15T12:00:00Z');
  await network.addSite(mill);
  await network.addSite(quay);
  return network;
}

test("Today shows the site's cars of today, first one first, and their total", async () => {
  const { charge, pages } = await openMill();
  await charge(mill.id, '2026-06-14 18:00', 11);
  await charge(mill.id, '2026-06-15 10:30', 31.5);
  await charge(mill.id, '2026-06-15 07:15', 20);
  await charge(quay.id, '2026-06-15 08:00', 40);
  const { cars, totalKwh } = await pages.today(mill);
  assert.deepEqual(
    cars.map(({ startedAt }) => startedAt),
    ['2026-06-15 07:15:00', '2026-06-15 10:30:00'],
  );
  assert.equal(totalKwh, 51.5);
});

test('Month shows the whole month and nothing around it', async () => {
  const { charge, pages } = await openMill();
  for (const start of ['2026-05-31 23:59', '2026-06-01 00:00', '2026-06-15 09:00']) {
    await charge(mill.id, start);
  }
  assert.equal((await pages.month(mill)).cars.length, 2);
});

test('an open Today page gets the cars that came since', async () => {
  const { charge, clock, lines, pages } = await openMill();
  const close = keepFresh(pages, mill, clock);
  await charge(mill.id, '2026-06-15 11:59');
  await clock.moveTo('2026-06-15T12:00:11Z');
  close();
  await clock.moveTo('2026-06-15T12:01:00Z');
  assert.deepEqual(
    lines.map(({ fields }) => fields.cars),
    [1],
  );
});

test('the clean-up only deletes what is older than we have to keep', async () => {
  const { charge, cleanUp, db } = await openMill();
  await charge(mill.id, '2016-06-14 12:00');
  await charge(mill.id, '2016-06-16 12:00');
  await cleanUp();
  assert.equal((await db.query('select id from charging_sessions')).length, 1);
});

import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { stopPostgres } from '../support/testDatabase.ts';
import { openTestNetwork, type NewSite } from '../support/testNetwork.ts';

after(stopPostgres);

const oldSite: NewSite = {
  id: 1,
  name: 'Mill',
  openedOn: '2025-01-01',
  carsPerDay: 30,
  chargers: 4,
};
const newSite: NewSite = { ...oldSite, id: 2, name: 'Quay', openedOn: '2026-06-01' };

test('Today reads as little for an old site as for a new one', async () => {
  const { addSite, chargeBetween, db, pages } = await openTestNetwork('2026-06-15T12:00:00Z');
  for (const site of [oldSite, newSite]) await addSite(site);
  await chargeBetween([oldSite, newSite], '2025-01-01 00:00', '2026-06-15 12:00');
  await pages.today(newSite);
  const blocksForNew = db.lastRead.blocks;
  await pages.today(oldSite);
  const blocksForOld = db.lastRead.blocks;
  assert.ok(
    blocksForOld <= blocksForNew * 2,
    `the old site needed ${blocksForOld} blocks and the new one ${blocksForNew}`,
  );
});

test('a car that starts at midnight is on one day only', async () => {
  const { addSite, charge, clock, pages } = await openTestNetwork('2026-06-15T23:30:00Z');
  await addSite(oldSite);
  await charge(oldSite.id, '2026-06-16 00:00');
  assert.equal((await pages.today(oldSite)).cars.length, 0);
  await clock.moveTo('2026-06-16T08:00:00Z');
  assert.equal((await pages.today(oldSite)).cars.length, 1);
});

test('a car that just plugged in is there the next time Today loads', async () => {
  const { addSite, charge, clock, pages } = await openTestNetwork('2026-06-15T12:00:00Z');
  await addSite(oldSite);
  await pages.today(oldSite);
  await charge(oldSite.id, '2026-06-15 12:00:05');
  await clock.moveTo('2026-06-15T12:00:10Z');
  assert.equal((await pages.today(oldSite)).cars.length, 1);
});

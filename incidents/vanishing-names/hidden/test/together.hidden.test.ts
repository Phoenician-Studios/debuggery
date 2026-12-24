import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runTwoSaturdays, secondSaturday } from '../scenario/twoSaturdays.ts';
import { openTestKitchen } from '../support/testKitchen.ts';

const saturday = 'sat-nov-14';

async function openForTwo() {
  const kitchen = openTestKitchen();
  kitchen.schedules.create(saturday, { morning: ['Ines'], lunch: [], evening: [] });
  const lucia = await kitchen.openEditor(saturday, 'Lucia');
  const omar = await kitchen.openEditor(saturday, 'Omar');
  return { ...kitchen, lucia, omar };
}

test('two coordinators with the page open at once both keep their changes', async () => {
  const { lucia, omar, schedules } = await openForTwo();
  lucia.change({ action: 'add', volunteer: 'Femi', shift: 'evening' });
  omar.change({ action: 'add', volunteer: 'Mei', shift: 'morning' });
  await lucia.save();
  await omar.save();
  assert.deepEqual(schedules.get(saturday).shifts, {
    morning: ['Ines', 'Mei'],
    lunch: [],
    evening: ['Femi'],
  });
});

test('somebody taken off the schedule stays off it', async () => {
  const { lucia, omar, schedules } = await openForTwo();
  lucia.change({ action: 'remove', volunteer: 'Ines', shift: 'morning' });
  omar.change({ action: 'add', volunteer: 'Mei', shift: 'morning' });
  await lucia.save();
  await omar.save();
  assert.deepEqual(schedules.get(saturday).shifts.morning, ['Mei']);
});

test('in a replay of that Friday, everyone added stays on and everyone removed stays off', async () => {
  const { schedules } = await runTwoSaturdays();
  const { morning, evening } = schedules.get(secondSaturday).shifts;
  assert.deepEqual(morning, ['Ines', 'Mei']);
  assert.deepEqual(evening.toSorted(), ['Femi', 'Hana', 'Noor']);
});

test('the page still saves by itself', async () => {
  const { openPage, schedules, clock } = await openForTwo();
  const { editor } = await openPage(saturday, 'Lucia');
  editor.change({ action: 'add', volunteer: 'Femi', shift: 'evening' });
  await clock.moveTo('2026-11-13T09:01:00Z');
  assert.deepEqual(schedules.get(saturday).shifts.evening, ['Femi']);
});

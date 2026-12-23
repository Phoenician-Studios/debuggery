import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openTestKitchen } from '../support/testKitchen.ts';

const saturday = 'sat-nov-14';

function openKitchen() {
  const kitchen = openTestKitchen();
  kitchen.schedules.create(saturday, { morning: ['Ines'], lunch: [], evening: [] });
  return kitchen;
}

test('saves who was added and who was removed', async () => {
  const { openEditor, schedules } = openKitchen();
  const editor = await openEditor(saturday, 'Lucia');
  editor.change({ action: 'add', volunteer: 'Femi', shift: 'evening' });
  editor.change({ action: 'remove', volunteer: 'Ines', shift: 'morning' });
  await editor.save();
  assert.deepEqual(schedules.get(saturday).shifts, { morning: [], lunch: [], evening: ['Femi'] });
});

test('every save makes a new version', async () => {
  const { openEditor, schedules } = openKitchen();
  const editor = await openEditor(saturday, 'Lucia');
  editor.change({ action: 'add', volunteer: 'Femi', shift: 'evening' });
  await editor.save();
  editor.change({ action: 'add', volunteer: 'Hana', shift: 'evening' });
  await editor.save();
  assert.equal(schedules.get(saturday).version, 3);
});

test('the page saves by itself, and only when something changed', async () => {
  const { openPage, schedules, clock } = openKitchen();
  const { editor } = await openPage(saturday, 'Lucia');
  editor.change({ action: 'add', volunteer: 'Femi', shift: 'evening' });
  await clock.moveTo('2026-11-13T09:05:00Z');
  assert.deepEqual(schedules.get(saturday).shifts.evening, ['Femi']);
  assert.equal(schedules.get(saturday).version, 2);
});

test('a second coordinator starts from what the first one saved', async () => {
  const { openEditor, schedules } = openKitchen();
  const lucia = await openEditor(saturday, 'Lucia');
  lucia.change({ action: 'add', volunteer: 'Femi', shift: 'evening' });
  await lucia.save();
  const omar = await openEditor(saturday, 'Omar');
  omar.change({ action: 'add', volunteer: 'Mei', shift: 'morning' });
  await omar.save();
  assert.deepEqual(schedules.get(saturday).shifts, {
    morning: ['Ines', 'Mei'],
    lunch: [],
    evening: ['Femi'],
  });
});

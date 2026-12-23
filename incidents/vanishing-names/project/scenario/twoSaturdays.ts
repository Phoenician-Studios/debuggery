import type { ScheduleEditor } from '../src/scheduleEditor.ts';
import type { ShiftName } from '../src/shifts.ts';
import { openTestKitchen } from '../support/testKitchen.ts';

export const firstSaturday = 'sat-nov-7';
export const secondSaturday = 'sat-nov-14';

const add = (editor: ScheduleEditor, shift: ShiftName, ...volunteers: string[]) =>
  volunteers.forEach((volunteer) => editor.change({ action: 'add', volunteer, shift }));

/** Two coordinators fill in two Saturdays. Autosave arrives in between. */
export async function runTwoSaturdays() {
  const kitchen = openTestKitchen('2026-11-02T10:00:00Z');
  const { clock, schedules } = kitchen;
  schedules.create(firstSaturday, { morning: ['Jonah'], lunch: ['Sam'], evening: ['Ravi'] });
  schedules.create(secondSaturday, { morning: ['Ines', 'Jonah'], lunch: ['Tomas'], evening: [] });

  // The Monday before the first Saturday, when people still pressed Save.
  const lucia = await kitchen.openEditor(firstSaturday, 'Lucia');
  await clock.moveTo('2026-11-02T10:04:10Z');
  const omar = await kitchen.openEditor(firstSaturday, 'Omar');
  add(lucia, 'morning', 'Ines');
  await clock.moveTo('2026-11-02T10:06:25Z');
  await lucia.save();
  add(omar, 'lunch', 'Tomas');
  await clock.moveTo('2026-11-02T10:09:40Z');
  await omar.save();
  await clock.moveTo('2026-11-03T08:31:05Z');
  const luciaAgain = await kitchen.openEditor(firstSaturday, 'Lucia');
  add(luciaAgain, 'morning', 'Ines');
  await clock.moveTo('2026-11-03T08:31:50Z');
  await luciaAgain.save();

  // The Friday before the second one. Omar leaves the page open all day.
  await clock.moveTo('2026-11-13T09:00:00Z');
  const omarsPage = await kitchen.openPage(secondSaturday, 'Omar');
  await clock.moveTo('2026-11-13T09:00:20Z');
  add(omarsPage.editor, 'morning', 'Mei');

  await clock.moveTo('2026-11-13T09:40:12Z');
  const luciasPage = await kitchen.openPage(secondSaturday, 'Lucia');
  await clock.moveTo('2026-11-13T09:40:30Z');
  add(luciasPage.editor, 'evening', 'Femi');
  await clock.moveTo('2026-11-13T09:41:05Z');
  add(luciasPage.editor, 'evening', 'Hana', 'Noor');
  await clock.moveTo('2026-11-13T09:43:00Z');
  luciasPage.editor.change({ action: 'remove', volunteer: 'Jonah', shift: 'morning' });
  await clock.moveTo('2026-11-13T09:44:00Z');
  luciasPage.close();

  await clock.moveTo('2026-11-13T11:15:05Z');
  add(omarsPage.editor, 'lunch', 'Priya');

  await clock.moveTo('2026-11-13T13:30:08Z');
  const luciasSecondPage = await kitchen.openPage(secondSaturday, 'Lucia');
  add(luciasSecondPage.editor, 'evening', 'Femi', 'Hana', 'Noor');
  await clock.moveTo('2026-11-13T13:31:00Z');
  luciasSecondPage.close();

  await clock.moveTo('2026-11-13T16:50:15Z');
  add(omarsPage.editor, 'lunch', 'Oskar');
  await clock.moveTo('2026-11-13T17:10:00Z');
  omarsPage.close();
  return kitchen;
}

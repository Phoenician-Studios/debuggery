import { describe, expect, it } from 'vitest';
import { difficulties } from '../difficulty/difficulty.ts';
import { findLesson } from '../lessons/catalog.ts';
import { incidents } from './catalog.ts';
import { loadIncident } from './loadIncident.ts';
import { logPin, rowPin } from './pins.ts';

it('lists the easiest incidents first', () => {
  const order = incidents.map(({ difficulty }) => difficulties.indexOf(difficulty));
  expect(order).toEqual(order.toSorted((a, b) => a - b));
  expect(incidents[0]?.difficulty).toBe('easy');
});

describe.each(incidents.map(({ id }) => id))('%s', (id) => {
  it('only links to lessons that exist', async () => {
    const { lessons } = await loadIncident(id);
    expect(lessons.filter((lessonId) => !findLesson(lessonId))).toEqual([]);
  });

  it('has no two pieces of evidence that would share a pin', async () => {
    const { logs, tables } = await loadIncident(id);
    const pins = [
      ...logs.map(logPin),
      ...tables.flatMap((table) => table.rows.map((row) => rowPin(table, row))),
    ].map((pin) => pin.id);
    expect(pins.filter((pin, index) => pins.indexOf(pin) !== index)).toEqual([]);
  });
});

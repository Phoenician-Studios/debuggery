import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bookingsByDay } from '../src/timetable.js';

test('a full week keeps each day separate', () => {
  const week = bookingsByDay([
    { dayIndex: 6, className: 'Sunday stretch' },
    { dayIndex: 4, className: 'Boxing' },
    { dayIndex: 4, className: 'Pilates' },
  ]);
  assert.deepEqual(
    week.map((d) => d.classes.length),
    [0, 0, 0, 0, 2, 0, 1],
  );
  assert.deepEqual(week[4]?.classes, ['Boxing', 'Pilates']);
});

test('no bookings gives seven empty days', () => {
  const week = bookingsByDay([]);
  assert.equal(week.length, 7);
  assert.ok(week.every((d) => d.classes.length === 0));
});

test('building the timetable twice gives two independent results', () => {
  const first = bookingsByDay([{ dayIndex: 1, className: 'Spin' }]);
  const second = bookingsByDay([{ dayIndex: 3, className: 'Yoga' }]);
  assert.deepEqual(first[3]?.classes, []);
  assert.deepEqual(second[1]?.classes, []);
});

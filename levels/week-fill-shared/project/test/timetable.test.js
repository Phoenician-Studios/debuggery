import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bookingsByDay } from '../src/timetable.js';

test('each class appears only on the day it was booked', () => {
  const week = bookingsByDay([
    { dayIndex: 0, className: 'Morning yoga' },
    { dayIndex: 2, className: 'Spin' },
  ]);

  assert.deepEqual(week[0], { day: 'Mon', classes: ['Morning yoga'] });
  assert.deepEqual(week[2], { day: 'Wed', classes: ['Spin'] });
  assert.deepEqual(week[1], { day: 'Tue', classes: [] });
});

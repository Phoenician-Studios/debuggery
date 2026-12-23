const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Groups a week's class bookings by day for the studio's timetable screen.
 * Each booking has a dayIndex from 0 (Monday) to 6 (Sunday).
 */
export function bookingsByDay(bookings) {
  const week = Array.from({ length: 7 }, () => []);
  for (const booking of bookings) {
    week[booking.dayIndex].push(booking.className);
  }
  return DAYS.map((day, index) => ({ day, classes: week[index] }));
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Groups a week's class bookings by day for the studio's timetable screen.
 * Each booking has a dayIndex from 0 (Monday) to 6 (Sunday).
 */
export function bookingsByDay(bookings) {
  const week = new Array(7).fill([]); // @fault
  for (const booking of bookings) {
    week[booking.dayIndex].push(booking.className);
    // @probe pushed "Monday's list after this booking": week[0]
  }
  // @probe same-list "Monday and Sunday share one array?": week[0] === week[6]
  return DAYS.map((day, index) => ({ day, classes: week[index] }));
}

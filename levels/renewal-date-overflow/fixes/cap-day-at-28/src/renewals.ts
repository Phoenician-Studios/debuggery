/**
 * Renewal dates for monthly and yearly plans. Dates are stored as midnight UTC,
 * so everything here uses the UTC methods and never the local time zone.
 */

/** The same day of the month, a number of months later. Every month has a 28th. */
export function addMonths(date: Date, months: number): Date {
  const next = new Date(date);
  next.setUTCDate(Math.min(next.getUTCDate(), 28));
  next.setUTCMonth(next.getUTCMonth() + months);
  return next;
}

/**
 * The next few renewal dates. Each one counts from the first billing date rather
 * than the one before it, so a short month doesn't pull every later date back.
 */
export function renewalSchedule(firstBilled: Date, count: number): Date[] {
  return Array.from({ length: count }, (_, index) => addMonths(firstBilled, index + 1));
}

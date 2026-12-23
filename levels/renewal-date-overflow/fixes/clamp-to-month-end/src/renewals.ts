/**
 * Renewal dates for monthly and yearly plans. Dates are stored as midnight UTC,
 * so everything here uses the UTC methods and never the local time zone.
 */

/** The same day of the month, a number of months later, or that month's last day if it's shorter. */
export function addMonths(date: Date, months: number): Date {
  const day = date.getUTCDate();
  const next = new Date(date);
  next.setUTCDate(1);
  next.setUTCMonth(next.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
  next.setUTCDate(Math.min(day, lastDay));
  return next;
}

/**
 * The next few renewal dates. Each one counts from the first billing date rather
 * than the one before it, so a short month doesn't pull every later date back.
 */
export function renewalSchedule(firstBilled: Date, count: number): Date[] {
  return Array.from({ length: count }, (_, index) => addMonths(firstBilled, index + 1));
}

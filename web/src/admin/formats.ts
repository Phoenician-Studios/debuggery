const dayFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

/** A day in UTC, such as 2026-12-24, the way people write it. */
export const formatDay = (day: string) => dayFormat.format(new Date(day));

export const formatCount = (count: number) => count.toLocaleString('en-US');

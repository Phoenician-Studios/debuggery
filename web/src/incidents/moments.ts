const day = new Intl.DateTimeFormat('en', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

/** `18:37:33` from an ISO time. Every time in an incident is in UTC, like most servers' logs. */
export function clockTime(at: string): string {
  return at.slice(11, 19);
}

/** `18:37:33.640`, for telling apart things that happened in the same second. */
export function preciseTime(at: string): string {
  return at.replace('Z', '').slice(11);
}

/** `Thu, Nov 12, 18:37` */
export function dayAndTime(at: string): string {
  return `${day.format(new Date(at))}, ${at.slice(11, 16)}`;
}

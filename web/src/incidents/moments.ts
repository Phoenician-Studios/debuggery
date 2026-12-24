const dayParts = { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' } as const;
const day = new Intl.DateTimeFormat('en', dayParts);
const dayAndYear = new Intl.DateTimeFormat('en', { ...dayParts, year: 'numeric' });

/** Whether days need their year, because these things didn't all happen in the same one. */
export function spansYears(items: readonly { at: string }[]): boolean {
  return new Set(items.map(({ at }) => at.slice(0, 4))).size > 1;
}

export interface DayGroup<T> {
  /** `Thu, Nov 12`, or `Thu, Nov 12, 2026` if they span more than one year */
  day: string;
  items: T[];
}

/** Splits things that are in time order into the days they happened on. */
export function groupByDay<T extends { at: string }>(items: readonly T[]): DayGroup<T>[] {
  const format = spansYears(items) ? dayAndYear : day;
  const groups: DayGroup<T>[] = [];
  for (const item of items) {
    const label = format.format(new Date(item.at));
    const latest = groups.at(-1);
    if (latest?.day === label) latest.items.push(item);
    else groups.push({ day: label, items: [item] });
  }
  return groups;
}

/** `18:37:33` from an ISO time. Every time in an incident is in UTC, like most servers' logs. */
export function clockTime(at: string): string {
  return at.slice(11, 19);
}

/** `18:37:33.640`, for telling apart things that happened in the same second. */
export function preciseTime(at: string): string {
  return at.replace('Z', '').slice(11);
}

/** `Thu, Nov 12, 18:37`, or `Thu, Nov 12, 2026, 18:37` */
export function dayAndTime(at: string, { withYear = false } = {}): string {
  return `${(withYear ? dayAndYear : day).format(new Date(at))}, ${at.slice(11, 16)}`;
}

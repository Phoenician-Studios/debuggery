/** The moment this many days earlier. */
export const daysBefore = (now: Date, days: number) =>
  new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();

/** The first of the last 7 days, where today is one of them. Admin lists accounts by these. */
export const firstOf7Days = (now: Date) => daysBefore(now, 6).slice(0, 10);

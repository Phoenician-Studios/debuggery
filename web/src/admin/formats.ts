const dateParts = { month: 'short', day: 'numeric', year: 'numeric' } as const;
const dateInUtc = new Intl.DateTimeFormat('en-US', { ...dateParts, timeZone: 'UTC' });
const momentInUtc = new Intl.DateTimeFormat('en-US', {
  ...dateParts,
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
});
const dateHere = new Intl.DateTimeFormat('en-US', dateParts);

/** A day in UTC, such as 2026-12-24, the way people write it. */
export const formatDay = (day: string) => dateInUtc.format(new Date(day));

/** The date and time of a moment, in UTC. */
export const formatMoment = (moment: string) => momentInUtc.format(new Date(moment));

/** The date of a moment, where the reader is. */
export const formatDate = (moment: string | Date) => dateHere.format(new Date(moment));

export const formatCount = (count: number) => count.toLocaleString('en-US');

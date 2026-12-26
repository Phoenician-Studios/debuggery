/** ADR 0025, ADR 0032 and the privacy page promise this for feedback and crash counts. */
export const daysKept = 90;

/** When something from this moment is old enough to delete. The next daily clean-up does it. */
export function keptUntil(moment: string): Date {
  const day = new Date(moment);
  day.setUTCDate(day.getUTCDate() + daysKept);
  return day;
}

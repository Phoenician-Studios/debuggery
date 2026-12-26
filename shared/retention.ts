/** ADRs 0025, 0032 and 0058 and the privacy page promise this for messages and crash counts. */
export const daysKept = 90;

/** When something from this moment is old enough to delete. The next daily clean-up does it. */
export function keptUntil(moment: string): Date {
  const day = new Date(moment);
  day.setUTCDate(day.getUTCDate() + daysKept);
  return day;
}

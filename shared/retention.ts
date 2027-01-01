/** ADRs 0025, 0032 and 0078 and the privacy page promise this for feedback, crash counts and what an account did. */
export const daysKept = 90;

/** ADR 0079 and the privacy page promise this for the limit on an account that was deleted. */
export const yearsStandingKept = 1;

/** When something from this moment is old enough to delete. The next daily clean-up does it. */
export function keptUntil(moment: string): Date {
  const day = new Date(moment);
  day.setUTCDate(day.getUTCDate() + daysKept);
  return day;
}

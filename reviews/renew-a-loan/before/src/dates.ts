/** Every loan is for two weeks. */
export const loanDays = 14;

/** Days are written as 2026-03-10, so comparing two of them as text gives the right order. */
export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

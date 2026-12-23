/**
 * The hourly job that reminds people about tomorrow's appointment. It sends to
 * everyone not yet reminded, then records who was, so the next run skips them.
 *
 * @param {{ id: string, email: string }[]} due appointments not yet reminded
 * @param {(appointment: { id: string, email: string }) => Promise<void>} sendEmail
 * @param {(ids: string[]) => Promise<void>} markReminded
 * @returns {Promise<{ sent: number, failed: number }>}
 */
export async function sendReminders(due, sendEmail, markReminded) {
  const results = await Promise.allSettled(due.map((appointment) => sendEmail(appointment)));
  const reminded = due.filter((_, index) => results[index].status === 'fulfilled');
  if (reminded.length > 0) await markReminded(reminded.map((appointment) => appointment.id));
  return { sent: reminded.length, failed: due.length - reminded.length };
}

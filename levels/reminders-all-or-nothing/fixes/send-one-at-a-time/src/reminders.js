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
  const reminded = [];
  try {
    for (const appointment of due) {
      await sendEmail(appointment);
      reminded.push(appointment.id);
    }
  } finally {
    if (reminded.length > 0) await markReminded(reminded);
  }
  return { sent: reminded.length, failed: due.length - reminded.length };
}

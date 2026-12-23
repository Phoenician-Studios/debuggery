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
  let failed = 0;
  await Promise.all(
    due.map((appointment) =>
      sendEmail(appointment).catch(() => {
        failed += 1;
      }),
    ),
  );
  await markReminded(due.map((appointment) => appointment.id));
  return { sent: due.length - failed, failed };
}

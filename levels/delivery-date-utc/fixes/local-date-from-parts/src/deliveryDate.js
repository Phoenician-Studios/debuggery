/**
 * Formats a delivery date from the warehouse API, such as "2027-03-14", for
 * the order confirmation email: "Sunday, March 14". The email is rendered in
 * the customer's own time zone.
 */
export function formatDeliveryDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

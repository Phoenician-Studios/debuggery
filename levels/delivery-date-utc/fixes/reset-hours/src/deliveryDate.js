/**
 * Formats a delivery date from the warehouse API, such as "2027-03-14", for
 * the order confirmation email: "Sunday, March 14". The email is rendered in
 * the customer's own time zone.
 */
export function formatDeliveryDate(isoDate) {
  const date = new Date(isoDate);
  date.setHours(0, 0, 0, 0);
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

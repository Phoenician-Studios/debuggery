/**
 * Formats a delivery date from the warehouse API, such as "2027-03-14", for
 * the order confirmation email: "Sunday, March 14". The email is rendered in
 * the customer's own time zone.
 */
export function formatDeliveryDate(isoDate) {
  const date = new Date(isoDate); // @fault
  // @probe parsed "the Date that was created": date.toString()
  const label = date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  // @probe label "label returned": label
  return label;
}

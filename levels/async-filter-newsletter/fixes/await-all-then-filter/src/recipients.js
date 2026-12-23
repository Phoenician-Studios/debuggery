/**
 * Picks who gets this week's newsletter. isSubscribed(customerId) asks the
 * mailing service and resolves to true or false.
 */
export async function newsletterRecipients(customers, isSubscribed) {
  const answers = await Promise.all(customers.map((customer) => isSubscribed(customer.id)));
  return customers.filter((customer, index) => answers[index]);
}

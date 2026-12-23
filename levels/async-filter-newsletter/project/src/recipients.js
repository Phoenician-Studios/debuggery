/**
 * Picks who gets this week's newsletter. isSubscribed(customerId) asks the
 * mailing service and resolves to true or false.
 */
export async function newsletterRecipients(customers, isSubscribed) {
  const recipients = customers.filter(async (customer) => { // @fault
    const subscribed = await isSubscribed(customer.id);
    // @probe answer "mailing service's answer": { customer: customer.name, subscribed }
    return subscribed;
  });
  // @probe kept "customers kept by filter": recipients.map((customer) => customer.name)
  return recipients;
}

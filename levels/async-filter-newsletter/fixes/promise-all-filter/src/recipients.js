/**
 * Picks who gets this week's newsletter. isSubscribed(customerId) asks the
 * mailing service and resolves to true or false.
 */
export async function newsletterRecipients(customers, isSubscribed) {
  return Promise.all(
    customers.filter(async (customer) => {
      const subscribed = await isSubscribed(customer.id);
      return subscribed;
    }),
  );
}

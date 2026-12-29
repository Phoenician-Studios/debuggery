import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newsletterRecipients } from '../src/recipients.js';

/** A fake mailing service that responds after a short delay, like a real API. */
function mailingService(subscribedIds) {
  return (customerId) =>
    new Promise((resolve) => setTimeout(() => resolve(subscribedIds.includes(customerId)), 5));
}

test('customers who unsubscribed do not get the newsletter', async () => {
  const customers = [
    { id: 'c1', name: 'Priya Natarajan' },
    { id: 'c2', name: 'Tomasz Wierzbicki' },
    { id: 'c3', name: 'Ada Okonkwo' },
  ];

  const recipients = await newsletterRecipients(customers, mailingService(['c1', 'c3']));

  assert.deepEqual(
    recipients.map((customer) => customer.name),
    ['Priya Natarajan', 'Ada Okonkwo'],
  );
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newsletterRecipients } from '../src/recipients.js';

const answerLater = (value, ms = 5) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
const customers = (...ids) => ids.map((id) => ({ id, name: `Customer ${id}` }));

test('nobody subscribed means nobody gets it', async () => {
  const recipients = await newsletterRecipients(customers('a', 'b'), () => answerLater(false));
  assert.deepEqual(recipients, []);
});

test('the original order is kept even when answers arrive out of order', async () => {
  const slowFirst = (id) => answerLater(id !== 'b', id === 'a' ? 30 : 1);
  const recipients = await newsletterRecipients(customers('a', 'b', 'c'), slowFirst);
  assert.deepEqual(recipients.map((customer) => customer.id), ['a', 'c']);
});

test('the result is the customer objects themselves, not the answers', async () => {
  const list = customers('x');
  const recipients = await newsletterRecipients(list, () => answerLater(true));
  assert.equal(recipients[0], list[0]);
});

test('if the mailing service fails, the send fails instead of going to everyone', async () => {
  const broken = () => Promise.reject(new Error('mailing service unavailable'));
  await assert.rejects(newsletterRecipients(customers('a'), broken), /mailing service unavailable/);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newAccountSettings, turnOffEmail } from '../src/settings.js';

test("one customer turning off email doesn't change it for the next new account", () => {
  const firstCustomer = newAccountSettings();
  turnOffEmail(firstCustomer);

  const nextCustomer = newAccountSettings();

  assert.equal(nextCustomer.notifications.email, true);
});

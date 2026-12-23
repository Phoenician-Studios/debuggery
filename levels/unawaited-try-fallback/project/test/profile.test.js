import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GUEST_PROFILE, loadProfile } from '../src/profile.js';

test('the account page falls back to the guest profile when the service is down', async () => {
  const serviceDown = () =>
    new Promise((resolve, reject) =>
      setTimeout(() => reject(new Error('profile service unavailable')), 5),
    );

  assert.deepEqual(await loadProfile('u-1042', serviceDown), GUEST_PROFILE);
});

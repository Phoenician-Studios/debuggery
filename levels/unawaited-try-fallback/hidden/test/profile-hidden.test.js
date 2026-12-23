import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GUEST_PROFILE, loadProfile } from '../src/profile.js';

test('a working service returns the real profile', async () => {
  const profile = { name: 'Marisol Quintero', recommendations: ['tea'] };
  assert.deepEqual(await loadProfile('u-7', async () => profile), profile);
});

test('any rejected request falls back, whatever the error says', async () => {
  const timeout = () => Promise.reject(new Error('request timed out after 3000ms'));
  assert.deepEqual(await loadProfile('u-8', timeout), GUEST_PROFILE);
});

test('a client that throws before making the request also falls back', async () => {
  const misconfigured = () => {
    throw new Error('PROFILE_URL is not set');
  };
  assert.deepEqual(await loadProfile('u-9', misconfigured), GUEST_PROFILE);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { latestVersion } from '../src/releases.ts';

test('the banner offers 1.10.0 over 1.9.2', () => {
  assert.equal(latestVersion(['1.8.0', '1.9.2', '1.10.0']), '1.10.0');
});

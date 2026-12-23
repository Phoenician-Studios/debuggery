import assert from 'node:assert/strict';
import { test } from 'node:test';
import { latestVersion, sortVersions } from '../src/releases.ts';

test('a new major version beats any minor version', () => {
  assert.equal(latestVersion(['1.10.0', '2.0.0', '1.9.9']), '2.0.0');
});

test('patch numbers compare as numbers too', () => {
  assert.deepEqual(sortVersions(['3.1.10', '3.1.2', '3.1.9']), ['3.1.2', '3.1.9', '3.1.10']);
});

test('a missing part counts as 0', () => {
  assert.deepEqual(sortVersions(['1.2.1', '1.2', '1.1.9']), ['1.1.9', '1.2', '1.2.1']);
});

test('the input list is left in its original order', () => {
  const versions = ['2.0.0', '1.0.0'];
  sortVersions(versions);
  assert.deepEqual(versions, ['2.0.0', '1.0.0']);
});

test('no versions means no banner', () => {
  assert.equal(latestVersion([]), undefined);
});

test('two-digit parts in every position sort correctly', () => {
  assert.deepEqual(sortVersions(['10.0.0', '9.12.0', '9.2.11', '9.2.3']), [
    '9.2.3',
    '9.2.11',
    '9.12.0',
    '10.0.0',
  ]);
});

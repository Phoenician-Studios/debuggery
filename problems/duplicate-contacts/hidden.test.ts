import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withoutDuplicates } from './solution.ts';

test('no contacts gives an empty list', () => {
  assert.deepEqual(withoutDuplicates([]), []);
});

test('ignores spaces around the email', () => {
  const contacts = [
    { name: 'Dee', email: 'dee@example.com' },
    { name: 'Dee', email: ' dee@example.com ' },
  ];
  assert.equal(withoutDuplicates(contacts).length, 1);
});

test('returns each contact exactly as it was entered', () => {
  const contacts = [{ name: 'Eli', email: ' Eli@Example.com' }];
  assert.deepEqual(withoutDuplicates(contacts), [{ name: 'Eli', email: ' Eli@Example.com' }]);
});

test('people who share a name but not an email are both kept', () => {
  const contacts = [
    { name: 'Sam', email: 'sam@example.com' },
    { name: 'Sam', email: 'sam@example.org' },
  ];
  assert.deepEqual(withoutDuplicates(contacts), contacts);
});

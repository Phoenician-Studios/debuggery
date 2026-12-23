import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withoutDuplicates } from './solution.ts';

test('keeps the first contact for each email', () => {
  const ana = { name: 'Ana', email: 'ana@example.com' };
  const bo = { name: 'Bo', email: 'bo@example.com' };
  const anaAgain = { name: 'Ana M.', email: 'ana@example.com' };

  assert.deepEqual(withoutDuplicates([ana, bo, anaAgain]), [ana, bo]);
});

test('ignores capital letters', () => {
  const contacts = [
    { name: 'Cy', email: 'cy@example.com' },
    { name: 'Cy', email: 'CY@example.com' },
  ];
  assert.equal(withoutDuplicates(contacts).length, 1);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mergeSettings } from './solution.ts';

test('changes one setting and keeps the rest', () => {
  const settings = mergeSettings({ theme: 'light', wrap: true }, { theme: 'dark' });
  assert.deepEqual(settings, { theme: 'dark', wrap: true });
});

test('changing part of a group keeps the rest of the group', () => {
  const defaults = { editor: { fontSize: 14, wrap: true } };
  assert.deepEqual(mergeSettings(defaults, { editor: { fontSize: 18 } }), {
    editor: { fontSize: 18, wrap: true },
  });
});

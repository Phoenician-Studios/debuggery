import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mergeSettings, type Settings } from './solution.ts';

test('groups inside groups are merged too', () => {
  const defaults = { editor: { cursor: { blink: true, width: 1 }, wrap: true } };
  assert.deepEqual(mergeSettings(defaults, { editor: { cursor: { width: 2 } } }), {
    editor: { cursor: { blink: true, width: 2 }, wrap: true },
  });
});

test('a list replaces the old list instead of mixing with it', () => {
  const defaults = { toolbar: ['bold', 'italic', 'link'] };
  assert.deepEqual(mergeSettings(defaults, { toolbar: ['link'] }), { toolbar: ['link'] });
});

test('null and a group can replace each other', () => {
  assert.deepEqual(mergeSettings({ sync: { hours: 1 } }, { sync: null }), { sync: null });
  assert.deepEqual(mergeSettings({ sync: null }, { sync: { hours: 1 } }), { sync: { hours: 1 } });
});

test('a setting the defaults never heard of is kept', () => {
  assert.deepEqual(mergeSettings({}, { beta: { drawing: true } }), { beta: { drawing: true } });
});

test("the inputs don't change, now or later", () => {
  const defaults = { editor: { fontSize: 14 }, toolbar: ['bold'] };
  const changes = { editor: { fontSize: 18 }, colours: ['red'] };
  const settings = mergeSettings(defaults, changes);
  (settings.toolbar as string[]).push('link');
  (settings.colours as string[]).push('blue');
  assert.deepEqual(defaults, { editor: { fontSize: 14 }, toolbar: ['bold'] });
  assert.deepEqual(changes, { editor: { fontSize: 18 }, colours: ['red'] });
});

test("an uploaded file can't sneak in settings through __proto__", () => {
  const upload = '{ "__proto__": { "admin": true }, "editor": { "__proto__": { "admin": true } } }';
  const settings = mergeSettings({ editor: { wrap: true } }, JSON.parse(upload));
  assert.equal(settings.admin, undefined);
  assert.equal((settings.editor as Settings).admin, undefined);
  assert.equal(({} as Settings).admin, undefined);
});

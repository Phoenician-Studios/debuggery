import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openLibrary } from '../support/openLibrary.ts';

test('lists who is waiting for a tool, longest first', () => {
  const { db, store } = openLibrary();
  const join = db.prepare(
    'INSERT INTO waiting_list (tool_id, name, phone, joined_on) VALUES (?, ?, ?, ?)',
  );
  join.run('ladder', 'Ines', '555-0142', '2026-03-04');
  join.run('ladder', 'Tomas', '555-0117', '2026-03-01');
  join.run('drill', 'Ada', '555-0163', '2026-03-02');
  assert.deepEqual(
    store.waitingFor('ladder').map(({ name }) => name),
    ['Tomas', 'Ines'],
  );
});

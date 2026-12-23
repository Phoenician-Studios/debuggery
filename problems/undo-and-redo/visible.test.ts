import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHistory } from './solution.ts';

test('undo goes back and redo goes forward', () => {
  const history = createHistory('a', 10);
  history.change('b');
  history.change('c');
  history.undo();
  history.undo();
  assert.equal(history.current(), 'a');
  history.redo();
  assert.equal(history.current(), 'b');
  history.redo();
  assert.equal(history.current(), 'c');
});

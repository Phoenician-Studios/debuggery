import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHistory } from './solution.ts';

test('does nothing when there is nothing to undo or redo', () => {
  const history = createHistory('a', 10);
  history.undo();
  history.redo();
  assert.equal(history.current(), 'a');
  history.change('b');
  history.redo();
  assert.equal(history.current(), 'b');
});

test('a new change throws away what could be redone', () => {
  const history = createHistory('a', 10);
  history.change('b');
  history.undo();
  history.change('x');
  history.redo();
  assert.equal(history.current(), 'x');
  history.undo();
  assert.equal(history.current(), 'a');
});

test('an empty string and 0 are states like any other', () => {
  const text = createHistory('', 10);
  text.change('Hi');
  text.undo();
  assert.equal(text.current(), '');

  const zoom = createHistory(1, 10);
  zoom.change(0);
  zoom.change(2);
  zoom.undo();
  assert.equal(zoom.current(), 0);
  zoom.redo();
  assert.equal(zoom.current(), 2);
});

test('keeps only the latest steps', () => {
  const history = createHistory(0, 3);
  for (let state = 1; state <= 6; state += 1) history.change(state);
  for (let i = 0; i < 10; i += 1) history.undo();
  assert.equal(history.current(), 3);
});

test("two editors don't share a history", () => {
  const first = createHistory('a', 10);
  const second = createHistory('b', 10);
  first.change('a2');
  second.undo();
  assert.equal(second.current(), 'b');
  assert.equal(first.current(), 'a2');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasChanged } from './solution.ts';

test("the order of keys doesn't matter and the order of a list does", () => {
  assert.equal(hasChanged({ a: 1, b: { c: 2, d: 3 } }, { b: { d: 3, c: 2 }, a: 1 }), false);
  assert.equal(hasChanged(['a', 'b'], ['b', 'a']), true);
});

test('notices what was added and what was removed', () => {
  assert.equal(hasChanged({ name: 'Zoe' }, { name: 'Zoe', phone: '1' }), true);
  assert.equal(hasChanged({ name: 'Zoe', phone: '1' }, { name: 'Zoe' }), true);
  assert.equal(hasChanged(['a'], ['a', 'b']), true);
  assert.equal(hasChanged(['a', 'b'], ['a']), true);
});

test('a key set to undefined counts as not being there', () => {
  assert.equal(hasChanged({ name: 'Zoe', phone: undefined }, { name: 'Zoe' }), false);
  assert.equal(hasChanged({ name: 'Zoe' }, { name: 'Zoe', phone: undefined }), false);
});

test('dates are compared by the moment they stand for', () => {
  const day = (text: string) => ({ due: new Date(text) });
  assert.equal(hasChanged(day('2027-04-01'), day('2027-04-01')), false);
  assert.equal(hasChanged(day('2027-04-01'), day('2027-04-02')), true);
});

test('null, an empty list and an empty object are three different things', () => {
  assert.equal(hasChanged({ tags: null }, { tags: [] }), true);
  assert.equal(hasChanged({ tags: [] }, { tags: {} }), true);
  assert.equal(hasChanged({ tags: {} }, { tags: null }), true);
  assert.equal(hasChanged({ tags: null }, { tags: null }), false);
});

test('values that only look alike are different', () => {
  assert.equal(hasChanged({ age: 1 }, { age: '1' }), true);
  assert.equal(hasChanged({ age: 0 }, { age: null }), true);
  assert.equal(hasChanged({ agreed: false }, { agreed: 0 }), true);
});

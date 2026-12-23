import assert from 'node:assert/strict';
import { test } from 'node:test';
import { memoize } from '../src/memoize.ts';

function counted<Args extends unknown[], Result>(fn: (...args: Args) => Result) {
  let calls = 0;
  const wrapped = memoize((...args: Args) => {
    calls++;
    return fn(...args);
  });
  return { wrapped, calls: () => calls };
}

test('repeat calls with the same arguments reuse the result', () => {
  const area = counted((size: { w: number; h: number }) => size.w * size.h);
  assert.equal(area.wrapped({ w: 2, h: 3 }), 6);
  assert.equal(area.wrapped({ w: 2, h: 3 }), 6);
  assert.equal(area.calls(), 1);
});

test('every argument is part of the key, not just the first', () => {
  const add = counted((a: number, b: number) => a + b);
  assert.equal(add.wrapped(1, 2), 3);
  assert.equal(add.wrapped(1, 5), 6);
});

test('a comma inside a value does not collide with two values', () => {
  const join = counted((...parts: string[]) => parts.length);
  assert.equal(join.wrapped('a,b'), 1);
  assert.equal(join.wrapped('a', 'b'), 2);
});

test('nested objects with different values get different results', () => {
  const total = counted((order: { lines: { pence: number }[] }) =>
    order.lines.reduce((sum, line) => sum + line.pence, 0),
  );
  assert.equal(total.wrapped({ lines: [{ pence: 100 }] }), 100);
  assert.equal(total.wrapped({ lines: [{ pence: 250 }] }), 250);
});

test('a number and the same digits as a string are different calls', () => {
  const kind = counted((value: number | string) => typeof value);
  assert.equal(kind.wrapped(7), 'number');
  assert.equal(kind.wrapped('7'), 'string');
});

import nodeAssert from 'node:assert/strict';
import { describe, expect, it } from 'vitest';
import { deepEqual } from './deepEqual.ts';

class Point {
  x: number;
  constructor(x: number) {
    this.x = x;
  }
}

function loop(value: number) {
  const node: { value: number; next?: object } = { value };
  node.next = node;
  return node;
}

function agreesWithNode(a: unknown, b: unknown): boolean {
  try {
    nodeAssert.deepEqual(a, b);
    return true;
  } catch {
    return false;
  }
}

const cases: [name: string, a: unknown, b: unknown, same: boolean][] = [
  ['equal nested data', { a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }, true],
  ['fields in another order', { a: 1, b: 2 }, { b: 2, a: 1 }, true],
  ['a missing field and an undefined one', { a: undefined }, {}, false],
  ['a missing field on the other side', {}, { a: undefined }, false],
  ['a number and its text', [1], ['1'], false],
  ['NaN and NaN', [NaN], [NaN], true],
  ['zero and minus zero', [0], [-0], false],
  ['null and undefined', [null], [undefined], false],
  ['arrays of different lengths', [1, 2], [1], false],
  ['an array and an object like it', [1], { 0: 1 }, false],
  ['a hole and undefined', new Array(1), [undefined], false],
  ['a class instance and a plain object', new Point(1), { x: 1 }, false],
  ['equal class instances', new Point(1), new Point(1), true],
  ['equal dates', new Date(5), new Date(5), true],
  ['different dates', new Date(5), new Date(6), false],
  ['patterns with different flags', /a/, /a/i, false],
  ['errors with different messages', new Error('a'), new Error('b'), false],
  ['Maps in another order', new Map([['a', 1], ['b', 2]]), new Map([['b', 2], ['a', 1]]), true], // prettier-ignore
  ['Maps with different values', new Map([['a', 1]]), new Map([['a', 2]]), false],
  ['Sets of equal objects', new Set([{ a: 1 }]), new Set([{ a: 1 }]), true],
  ['Sets that repeat a partner', new Set([{ a: 1 }, { a: 1 }]), new Set([{ a: 1 }, { a: 2 }]), false], // prettier-ignore
  ['circular values', loop(1), loop(1), true],
  ['different circular values', loop(1), loop(2), false],
];

describe('deepEqual', () => {
  it.each(cases)('compares %s like Node', (_name, a, b, same) => {
    expect(deepEqual(a, b)).toBe(same);
    expect(agreesWithNode(a, b)).toBe(same);
  });
});

import { inspect } from 'node:util';
import { describe, expect, it } from 'vitest';
import { formatLogLine, formatValue } from './formatValue.ts';

class Money {
  cents = 250;
}

const circular: { self?: object } = {};
circular.self = circular;

describe('formatValue', () => {
  it.each([
    ['numbers', [0, -0, 1.5, NaN, 10n]],
    ['empty values', [null, undefined, '', [], {}]],
    ['quotes', ["it's", 'say "hi"', 'a\nb', '\\', `'"`, '\'"`']],
    ['nesting', { a: { b: { c: { d: 1 } } }, list: [[1], [[2]]] }],
    ['awkward keys', { 'content-type': 1, $ok: 2, '3': 3 }],
    ['Map and Set', [new Map([['a', { n: 1 }]]), new Set([1, 'x']), new Map()]],
    ['class instances', [new Money()]],
    ['objects without a prototype', Object.assign(Object.create(null) as object, { a: 1 })],
    ['functions', [formatValue, () => 1, Money, async function load() {}]],
    ['dates and patterns', [new Date(0), new Date(NaN), /a+/g]],
    ['a long object', { first: 'x'.repeat(30), second: 'y'.repeat(30), third: [1, 2, 3] }],
    ['a circular child', [circular.self === circular]],
  ])('prints %s the way Node does', (_name, value) => {
    expect(formatValue(value)).toBe(inspect(value));
  });

  it("stops at a value that's inside itself", () => {
    expect(formatValue(circular)).toBe('{ self: [Circular *1] }');
  });

  it('prints an error without its stack', () => {
    expect(formatValue(new TypeError('no'))).toBe('TypeError: no');
    expect(formatValue({ cause: new Error('no') })).toBe('{ cause: [Error: no] }');
  });

  it('leaves top-level strings unquoted in a log line', () => {
    expect(formatLogLine(['total:', 3, ['a']])).toBe("total: 3 [ 'a' ]");
  });
});

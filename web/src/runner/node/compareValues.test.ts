import { describe, expect, it } from 'vitest';
import type { Piece } from '../project.ts';
import { compareValues } from './compareValues.ts';

/** The printed value, with stars around the parts that are marked. */
const marked = (pieces: readonly Piece[]) =>
  pieces.map(({ text, differs }) => (differs ? `*${text}*` : text)).join('');

function compare(expected: unknown, received: unknown) {
  const comparison = compareValues(expected, received);
  return [marked(comparison.expected), marked(comparison.received)];
}

class Money {
  cents = 250;
}

describe('comparing two values that differ', () => {
  it.each<[string, unknown, unknown, string, string]>([
    ['numbers', 3, 2, '*3*', '*2*'],
    ['text', 'first', undefined, "*'first'*", '*undefined*'],
    [
      'one field',
      { received: 6500, failed: 0 },
      { received: 10500, failed: 0 },
      '{ received: *6500*, failed: 0 }',
      '{ received: *10500*, failed: 0 }',
    ],
    [
      'a field inside another object',
      { editor: { cursor: { width: 2 }, wrap: true } },
      { editor: { cursor: { width: 1 }, wrap: true } },
      '{ editor: { cursor: { width: *2* }, wrap: true } }',
      '{ editor: { cursor: { width: *1* }, wrap: true } }',
    ],
    [
      'a missing field, with its name',
      { fontSize: 18, wrap: true },
      { fontSize: 18 },
      '{ fontSize: 18, *wrap: true* }',
      '{ fontSize: 18 }',
    ],
    [
      'a field in an item of a list',
      [{ start: 540, end: 730 }],
      [
        { start: 540, end: 590 },
        { start: 700, end: 730 },
      ],
      '[ { start: 540, end: *730* } ]',
      '[ { start: 540, end: *590* }, *{ start: 700, end: 730 }* ]',
    ],
    ['a missing item', ['a', 'b'], ['a'], "[ 'a', *'b'* ]", "[ 'a' ]"],
    ['a missing first item', ['a', 'b', 'c'], ['b', 'c'], "[ *'a'*, 'b', 'c' ]", "[ 'b', 'c' ]"],
    ['items too many', ['a', 'c'], ['a', 'b', 'c'], "[ 'a', 'c' ]", "[ 'a', *'b'*, 'c' ]"],
    ['one item twice', ['a'], ['a', 'a'], "[ 'a' ]", "[ 'a', *'a'* ]"],
    ['nothing in the list', ['a'], [], "[ *'a'* ]", '[]'],
    ['a list and an object', [], {}, '*[]*', '*{}*'],
    ['another class', { cents: 250 }, new Money(), '*{ cents: 250 }*', '*Money { cents: 250 }*'],
    [
      'a Map',
      new Map([['a', 1]]),
      new Map([['a', 2]]),
      "*Map(1) { 'a' => 1 }*",
      "*Map(1) { 'a' => 2 }*",
    ],
    [
      'errors with fields of their own, which are not printed',
      Object.assign(new Error('too big'), { status: 413 }),
      Object.assign(new Error('too slow'), { status: 408 }),
      '*Error: too big*',
      '*Error: too slow*',
    ],
    [
      'a Map with a field of its own',
      Object.assign(new Map([['a', 1]]), { limit: 1 }),
      Object.assign(new Map([['a', 1]]), { limit: 2 }),
      "*Map(1) { 'a' => 1 }*",
      "*Map(1) { 'a' => 1 }*",
    ],
    ['dates', new Date(0), new Date(1), '*1970-01-01T00:00:00.000Z*', '*1970-01-01T00:00:00.001Z*'],
    [
      'what is too deep to print',
      { a: { b: { c: { d: 1 } } } },
      { a: { b: { c: { d: 2 } } } },
      '{ a: { b: { c: *[Object]* } } }',
      '{ a: { b: { c: *[Object]* } } }',
    ],
    ['fields that are not printed', { [Symbol('id')]: 1 }, { [Symbol('id')]: 1 }, '*{}*', '*{}*'],
  ])('marks %s', (_name, expected, received, markedExpected, markedReceived) => {
    expect(compare(expected, received)).toEqual([markedExpected, markedReceived]);
  });

  it('leaves the space at the start of a line out of a mark', () => {
    const long = { first: 'x'.repeat(40), second: 'y'.repeat(40) };
    expect(compare([long], [])[0]).toBe(
      `[\n  *{*\n    *first: '${long.first}',*\n    *second: '${long.second}'*\n  *}*\n]`,
    );
  });

  it('copes with a value that is inside itself', () => {
    const circular = (n: number) => {
      const value: { n: number; self?: object } = { n };
      value.self = value;
      return value;
    };
    expect(compare(circular(1), circular(2))[0]).toMatch(/^\{ n: \*1\*, self: /);
  });

  it('marks everything in values nested too deeply to compare', () => {
    const nested = () => {
      let value: object = {};
      for (let depth = 0; depth < 50_000; depth += 1) value = { child: value };
      return value;
    };
    const everything = '*{ child: { child: { child: [Object] } } }*';
    expect(compare(nested(), nested())).toEqual([everything, everything]);
  });
});

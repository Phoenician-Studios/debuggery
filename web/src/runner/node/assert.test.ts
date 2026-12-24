import nodeAssert from 'node:assert/strict';
import { describe, expect, it } from 'vitest';
import { assert as ourAssert } from './assert.ts';

type Assert = typeof ourAssert;
const throwError = () => {
  throw new RangeError('too big');
};

const passing: [string, (assert: Assert) => unknown][] = [
  ['a truthy value', (assert) => assert(1)],
  ['equal numbers', (assert) => assert.equal(NaN, NaN)],
  ['different numbers', (assert) => assert.notEqual(1, 2)],
  ['equal data', (assert) => assert.deepEqual([{ a: 1 }], [{ a: 1 }])],
  ['different data', (assert) => assert.notDeepEqual([1], [2])],
  ['matching text', (assert) => assert.match('hello', /ell/)],
  ['text without the pattern', (assert) => assert.doesNotMatch('hello', /z/)],
  ['any error', (assert) => assert.throws(throwError)],
  ['an error by class', (assert) => assert.throws(throwError, RangeError)],
  ['an error by pattern', (assert) => assert.throws(throwError, /RangeError: too big/)],
  ['an error by fields', (assert) => assert.throws(throwError, { name: 'RangeError', message: /big/ })], // prettier-ignore
  ['an error by check', (assert) => assert.throws(throwError, (e: unknown) => e instanceof Error)],
  ['a rejected promise', (assert) => assert.rejects(Promise.reject(new Error('no')), /no/)],
  ['an async function that rejects', (assert) => assert.rejects(async () => throwError())],
];

const failing: [string, (assert: Assert) => unknown][] = [
  ['a falsy value', (assert) => assert.ok(0)],
  ['numbers that differ', (assert) => assert.equal(1, 2)],
  ['numbers that match', (assert) => assert.notEqual(1, 1)],
  ['data that differs', (assert) => assert.deepEqual([1], ['1'])],
  ['data that matches', (assert) => assert.notDeepEqual([1], [1])],
  ['text without a match', (assert) => assert.match('hello', /z/)],
  ['text with an unwanted match', (assert) => assert.doesNotMatch('hello', /ell/)],
  ['nothing thrown', (assert) => assert.throws(() => 1)],
  ['an error of another class', (assert) => assert.throws(throwError, TypeError)],
  ['an error with another message', (assert) => assert.throws(throwError, /small/)],
  ['an error with other fields', (assert) => assert.throws(throwError, { message: 'small' })],
  ['an error the check refuses', (assert) => assert.throws(throwError, () => false)],
  ['a promise that resolves', (assert) => assert.rejects(Promise.resolve(1))],
  ['a deliberate failure', (assert) => assert.fail('stop')],
];

/** Runs the same check with Node's assert and ours. */
const both = [ourAssert, nodeAssert as unknown as Assert];

describe('assert', () => {
  it.each(passing)('accepts %s, like Node', async (_name, check) => {
    for (const assert of both) await check(assert);
  });

  it.each(failing)('refuses %s, like Node', async (_name, check) => {
    for (const assert of both) await expect((async () => check(assert))()).rejects.toThrow();
  });

  it('shows both values, after the message the test gave', () => {
    expect(() => ourAssert.equal(2, 3, 'counts every page')).toThrow(
      'counts every page\nExpected: 3\nReceived: 2',
    );
  });
});

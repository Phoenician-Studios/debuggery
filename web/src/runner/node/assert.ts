import { formatValue } from '../formatValue.ts';
import type { TestResult, ValueComparison } from '../project.ts';
import { compareValues } from './compareValues.ts';
import { deepEqual } from './deepEqual.ts';

export class AssertionError extends Error {
  override name = 'AssertionError';
}

/** Two values should have been equal. The message has both, as in Node. */
class UnequalError extends AssertionError {
  readonly comparison: ValueComparison;
  readonly note: string | undefined;

  constructor(actual: unknown, expected: unknown, note: string | undefined) {
    const values = `Expected: ${formatValue(expected)}\nReceived: ${formatValue(actual)}`;
    super(note ? `${note}\n${values}` : values);
    this.comparison = compareValues(expected, actual);
    this.note = note;
  }
}

/** The values an error is about and the test's own message, if it's about two values. */
export function comparisonIn(
  error: unknown,
): Pick<TestResult, 'message' | 'comparison'> | undefined {
  if (!(error instanceof UnequalError)) return undefined;
  const { comparison, note } = error;
  return { comparison, ...(note && { message: note }) };
}

/** What a thrown error should look like, as in Node: a pattern, a class, a check or fields. */
type ExpectedError =
  | RegExp
  | (new (...args: never[]) => Error)
  | ((error: unknown) => boolean)
  | Record<string, unknown>;

function check(condition: boolean, message: string | undefined, explanation: string): void {
  if (!condition) throw new AssertionError(message ? `${message}\n${explanation}` : explanation);
}

function checkEqual(isEqual: boolean, actual: unknown, expected: unknown, message?: string): void {
  if (!isEqual) throw new UnequalError(actual, expected, message);
}

function ok(value: unknown, message?: string): void {
  check(Boolean(value), message, `Expected something truthy\nReceived: ${formatValue(value)}`);
}

const comparisons = {
  equal(actual: unknown, expected: unknown, message?: string) {
    checkEqual(Object.is(actual, expected), actual, expected, message);
  },
  notEqual(actual: unknown, expected: unknown, message?: string) {
    check(!Object.is(actual, expected), message, `Expected anything but ${formatValue(expected)}`);
  },
  deepEqual(actual: unknown, expected: unknown, message?: string) {
    checkEqual(deepEqual(actual, expected), actual, expected, message);
  },
  notDeepEqual(actual: unknown, expected: unknown, message?: string) {
    check(!deepEqual(actual, expected), message, `Expected anything but ${formatValue(expected)}`);
  },
  match(text: string, pattern: RegExp, message?: string) {
    check(pattern.test(text), message, `Expected text matching ${pattern}\nReceived: ${text}`);
  },
  doesNotMatch(text: string, pattern: RegExp, message?: string) {
    check(!pattern.test(text), message, `Expected no text matching ${pattern}\nReceived: ${text}`);
  },
};

function throws(run: () => unknown, expected?: ExpectedError | string, message?: string): void {
  let error: unknown;
  try {
    run();
  } catch (thrown) {
    error = thrown;
    checkError(error, expected, message);
    return;
  }
  throw new AssertionError(
    withReason('Expected an error, but nothing was thrown', expected, message),
  );
}

async function rejects(
  promiseOrRun: Promise<unknown> | (() => Promise<unknown>),
  expected?: ExpectedError | string,
  message?: string,
): Promise<void> {
  try {
    await (typeof promiseOrRun === 'function' ? promiseOrRun() : promiseOrRun);
  } catch (error) {
    checkError(error, expected, message);
    return;
  }
  throw new AssertionError(
    withReason('Expected the promise to reject, but it resolved', expected, message),
  );
}

/** Node lets the message take the second place when there's nothing to compare with. */
function withReason(reason: string, expected: unknown, message: string | undefined): string {
  const note = typeof expected === 'string' ? expected : message;
  return note ? `${note}\n${reason}` : reason;
}

function checkError(
  error: unknown,
  expected: ExpectedError | string | undefined,
  message: string | undefined,
): void {
  if (expected === undefined || typeof expected === 'string') return;
  const received = `Received: ${String(error)}`;
  if (expected instanceof RegExp) {
    check(
      expected.test(String(error)),
      message,
      `Expected an error matching ${expected}\n${received}`,
    );
  } else if (isErrorClass(expected)) {
    check(error instanceof expected, message, `Expected a ${expected.name}\n${received}`);
  } else if (typeof expected === 'function') {
    check(expected(error) === true, message, `That's not the error the test expected\n${received}`);
  } else {
    for (const [key, value] of Object.entries(expected)) {
      const actual: unknown = Reflect.get(Object(error), key);
      const isMatch =
        value instanceof RegExp ? value.test(String(actual)) : deepEqual(actual, value);
      const note = `The error's ${key} is different`;
      checkEqual(isMatch, actual, value, message ? `${message}\n${note}` : note);
    }
  }
}

function isErrorClass(value: unknown): value is new (...args: never[]) => Error {
  return typeof value === 'function' && (value === Error || value.prototype instanceof Error);
}

function fail(message = 'Failed'): never {
  throw new AssertionError(message);
}

/** The parts of `node:assert/strict` our tests use. */
export const assert = Object.assign(ok, {
  ok,
  ...comparisons,
  strictEqual: comparisons.equal,
  deepStrictEqual: comparisons.deepEqual,
  throws,
  rejects,
  fail,
  AssertionError,
});

import { deepestLevel, formatWithMarks, type Difference } from '../formatValue.ts';
import type { ValueComparison } from '../project.ts';
import { deepEqual } from './deepEqual.ts';

/** Prints two values that aren't equal, with the parts that differ marked in both. */
export function compareValues(expected: unknown, received: unknown): ValueComparison {
  const differences = differencesBetween(expected, received);
  return {
    kind: 'values',
    expected: formatWithMarks(expected, differences.expected),
    received: formatWithMarks(received, differences.received),
  };
}

interface Differences {
  expected: Difference;
  received: Difference;
}

const everything: Differences = { expected: 'value', received: 'value' };

/** A test that failed has to say so, even when its values can't be compared in detail. */
function differencesBetween(expected: unknown, received: unknown): Differences {
  try {
    return findDifferences(expected, received, 0);
  } catch {
    // Too many levels for the call stack, or a getter that throws.
    return everything;
  }
}

function findDifferences(expected: unknown, received: unknown, level: number): Differences {
  // What's deeper isn't printed, so a mark there wouldn't show.
  if (level > deepestLevel || !isObject(expected) || !isObject(received)) return everything;
  const prototype: unknown = Object.getPrototypeOf(expected);
  if (prototype !== Object.getPrototypeOf(received)) return everything;

  const marks = { expected: new Map<PropertyKey, Difference>(), received: new Map() };
  const markPair = (expectedKey: PropertyKey, receivedKey: PropertyKey) => {
    const one: unknown = Reflect.get(expected, expectedKey);
    const other: unknown = Reflect.get(received, receivedKey);
    if (deepEqual(one, other)) return;
    const inside = findDifferences(one, other, level + 1);
    marks.expected.set(expectedKey, inside.expected);
    marks.received.set(receivedKey, inside.received);
  };

  if (Array.isArray(expected) && Array.isArray(received)) {
    const { start, expectedEnd, receivedEnd } = unequalMiddle(expected, received);
    for (let index = start; index < Math.max(expectedEnd, receivedEnd); index += 1) {
      if (index >= receivedEnd) marks.expected.set(index, 'entry');
      else if (index >= expectedEnd) marks.received.set(index, 'entry');
      else markPair(index, index);
    }
  } else {
    for (const key of Object.keys(expected)) {
      if (Object.hasOwn(received, key)) markPair(key, key);
      else marks.expected.set(key, 'entry');
    }
    for (const key of Object.keys(received)) {
      if (!Object.hasOwn(expected, key)) marks.received.set(key, 'entry');
    }
  }
  // The difference is in something that has no fields, such as a Map, or that isn't printed.
  return marks.expected.size + marks.received.size > 0 ? marks : everything;
}

const isObject = (value: unknown): value is object => typeof value === 'object' && value !== null;

/** What's left of two lists without the items that are equal at their starts and their ends. */
function unequalMiddle(expected: readonly unknown[], received: readonly unknown[]) {
  const shortest = Math.min(expected.length, received.length);
  let start = 0;
  while (start < shortest && deepEqual(expected[start], received[start])) start += 1;
  let same = 0;
  while (same < shortest - start && deepEqual(expected.at(-1 - same), received.at(-1 - same))) {
    same += 1;
  }
  return { start, expectedEnd: expected.length - same, receivedEnd: received.length - same };
}

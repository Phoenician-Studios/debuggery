/**
 * Whether two values have the same shape and contents, by the rules of Node's strict
 * `deepEqual`: `Object.is` for primitives, matching prototypes, and no coercion anywhere.
 */
export function deepEqual(actual: unknown, expected: unknown): boolean {
  return isSame(actual, expected, new Map());
}

/** Pairs already being compared further up, so circular values don't recurse forever. */
type Comparing = Map<object, object>;

function isSame(a: unknown, b: unknown, comparing: Comparing): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (comparing.has(a)) return comparing.get(a) === b;

  comparing.set(a, b);
  const result = hasSameContents(a, b, comparing) && hasSameFields(a, b, comparing);
  comparing.delete(a);
  return result;
}

function hasSameContents(a: object, b: object, comparing: Comparing): boolean {
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length;
  if (a instanceof Date && b instanceof Date) return Object.is(a.getTime(), b.getTime());
  if (a instanceof RegExp) return String(a) === String(b);
  if (a instanceof Error && b instanceof Error) return a.name === b.name && a.message === b.message;
  if (a instanceof Map && b instanceof Map) return hasSameEntries(a, b, comparing);
  if (a instanceof Set && b instanceof Set) return hasSameMembers([...a], [...b], comparing);
  if (a instanceof Promise || a instanceof WeakMap || a instanceof WeakSet) return false;
  return true;
}

function hasSameEntries(a: Map<unknown, unknown>, b: Map<unknown, unknown>, comparing: Comparing) {
  return hasSameMembers([...a], [...b], comparing);
}

/** Order doesn't matter in a Map or a Set, so each member needs a partner of its own. */
function hasSameMembers(a: unknown[], b: unknown[], comparing: Comparing): boolean {
  if (a.length !== b.length) return false;
  const unmatched = [...b];
  return a.every((member) => {
    const partner = unmatched.findIndex((other) => isSame(member, other, comparing));
    if (partner === -1) return false;
    unmatched.splice(partner, 1);
    return true;
  });
}

function hasSameFields(a: object, b: object, comparing: Comparing): boolean {
  const keys = ownEnumerableKeys(a);
  if (keys.length !== ownEnumerableKeys(b).length) return false;
  return keys.every(
    (key) =>
      Object.prototype.propertyIsEnumerable.call(b, key) &&
      isSame(Reflect.get(a, key), Reflect.get(b, key), comparing),
  );
}

function ownEnumerableKeys(value: object): PropertyKey[] {
  return Reflect.ownKeys(value).filter((key) =>
    Object.prototype.propertyIsEnumerable.call(value, key),
  );
}

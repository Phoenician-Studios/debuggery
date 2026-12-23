export function shareRequests<Key, Value>(
  load: (key: Key) => Promise<Value>,
): (key: Key) => Promise<Value> {
  const answers = new Map<Key, Value>();
  return async (key) => {
    const known = answers.get(key);
    if (known !== undefined) return known;
    const value = await load(key);
    answers.set(key, value);
    setTimeout(() => answers.delete(key), 0);
    return value;
  };
}

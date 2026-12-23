export function shareRequests<Key, Value>(
  load: (key: Key) => Promise<Value>,
): (key: Key) => Promise<Value> {
  throw new Error('Not written yet');
}

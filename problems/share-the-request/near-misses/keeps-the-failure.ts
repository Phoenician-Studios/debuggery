export function shareRequests<Key, Value>(
  load: (key: Key) => Promise<Value>,
): (key: Key) => Promise<Value> {
  const underWay = new Map<Key, Promise<Value>>();
  return (key) => {
    const shared = underWay.get(key);
    if (shared) return shared;
    const request = load(key).then((value) => {
      underWay.delete(key);
      return value;
    });
    underWay.set(key, request);
    return request;
  };
}

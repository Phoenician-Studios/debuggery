export function shareRequests<Key, Value>(
  load: (key: Key) => Promise<Value>,
): (key: Key) => Promise<Value> {
  const requests = new Map<Key, Promise<Value>>();
  return (key) => {
    const request = requests.get(key) ?? load(key);
    requests.set(key, request);
    return request;
  };
}

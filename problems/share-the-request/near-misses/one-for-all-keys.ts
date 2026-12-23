export function shareRequests<Key, Value>(
  load: (key: Key) => Promise<Value>,
): (key: Key) => Promise<Value> {
  let underWay: Promise<Value> | undefined;
  return (key) => {
    underWay ??= load(key).finally(() => (underWay = undefined));
    return underWay;
  };
}

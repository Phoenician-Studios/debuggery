Generating a thumbnail is expensive, so a photo app keeps recent ones in memory, where space is limited. Implement `RecentCache`, which stores up to `limit` values and evicts the one that has gone unused the longest when it needs room.

- `get(key)` returns the value, or `undefined` if the key isn't there.
- `set(key, value)` adds or replaces a value.
- Both count as using the key.

```ts
const cache = new RecentCache<string>(2);

cache.set('beach', 'beach.jpg');
cache.set('forest', 'forest.jpg');
cache.get('beach'); // 'beach.jpg'

cache.set('city', 'city.jpg'); // the cache is full, so 'forest' is evicted
cache.get('forest'); // undefined
```

`forest` is evicted because `beach` was used more recently.

**Constraints:** `limit` is 1 to 1,000, with up to 100,000 calls. Values are never `undefined`.

A photo app keeps thumbnails in memory so it doesn't have to make them again, but only has room for a few. Write `RecentCache`, which holds up to `limit` values. When it's full and something new arrives, it drops whatever hasn't been used for the longest time.

- `get(key)` returns the value, or `undefined` if it isn't there.
- `set(key, value)` adds a value, or replaces the one that's there.
- Both count as using the key.

```ts
const thumbnails = new RecentCache<string>(2);
thumbnails.set('beach', '…');
thumbnails.set('forest', '…');
thumbnails.get('beach');
thumbnails.set('city', '…'); // drops 'forest', because 'beach' was used later
```

You can assume `limit` is at least 1 and that nobody stores `undefined`.

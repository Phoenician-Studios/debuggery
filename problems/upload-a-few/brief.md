Somebody uploads 200 vacation photos. Sending all of them at once would slow down their connection, and sending one at a time would take all evening. Implement `mapWithLimit`, which processes a list with a limited number of items at the same time.

- **Input:** `items`, the list, `limit`, how many can be under way at once, and `work`, an asynchronous function that processes one item.
- **Output:** a promise for the results, in the order of the items, no matter which one finishes first.
- As soon as one item is finished, start the next one.
- If one fails, reject with its error and don't start any more. Those that are already under way can finish.

```ts
const links = await mapWithLimit(photos, 3, (photo) => upload(photo));
```

There are never more than three uploads at once, and `links` has the link for each photo, in the order of `photos`.

**Constraints:** `limit` is at least 1, and it can be larger than the number of items.

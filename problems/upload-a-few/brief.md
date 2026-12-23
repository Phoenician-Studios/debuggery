Somebody picks 200 holiday photos to upload. Sending them all at once would choke their connection, and sending them one by one takes all evening. Write `mapWithLimit`, which calls `work` for every item with at most `limit` running at the same time.

- As soon as one finishes, start the next.
- Return the results in the order of the items, whichever finished first.
- If one fails, reject with its error and don't start any more. Those already running can finish.

```ts
const links = await mapWithLimit(photos, 3, (photo) => upload(photo));
```

You can assume `limit` is at least 1.

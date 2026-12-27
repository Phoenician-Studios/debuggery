An API returns its results one page at a time. Implement `fetchAll`, which fetches all the pages and collects their items.

- **Input:** `fetchPage`, a function that fetches one page, and `maxPages`, the most pages to fetch.
- **Output:** a promise for the items of all pages, in order.
- `fetchPage(null)` returns the first page. Each page has `items` and a `nextCursor`, which you pass to `fetchPage` to get the next one.
- `nextCursor` is `null` on the last page. Any number, including 0, means that there's another page.
- If there are still more pages after `maxPages` of them, throw an error and don't fetch another one. Otherwise, an API with a bug could keep the app busy forever.

```ts
// fetchPage(null) returns { items: ['a', 'b'], nextCursor: 1 }
// fetchPage(1) returns { items: ['c'], nextCursor: null }
await fetchAll(fetchPage, 10); // ['a', 'b', 'c']
```

**Constraints:** `maxPages` is at least 1. A page can be empty even if it isn't the last one.

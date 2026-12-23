An API returns its results a page at a time. Write `fetchAll`, which collects the items from every page, in order.

- Call `fetchPage(null)` for the first page. Each page has `items` and a `nextCursor` to pass to the next call.
- `nextCursor` is `null` on the last page. Any number, including 0, means there's more.
- Stop a runaway API: if there are still more pages after `maxPages` of them, throw an error instead of fetching another.

```ts
const orders = await fetchAll((cursor) => api.listOrders({ cursor }), 100);
```

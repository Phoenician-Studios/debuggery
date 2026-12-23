An email service accepts a limited number of recipients per request. Write `toBatches`, which splits a list into batches of at most `size` items, keeping the order.

- The last batch may be smaller.
- An empty list gives no batches at all, so the result is `[]`.
- `size` has to be a whole number of 1 or more. Throw a `RangeError` for anything else.
- Leave the list you were given as it was.

```ts
toBatches(['ana', 'bo', 'cy'], 2); // [['ana', 'bo'], ['cy']]
```

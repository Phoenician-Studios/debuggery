An email service accepts a limited number of recipients per request, so a long mailing list has to be sent in parts. Implement `toBatches`, which splits a list into batches of at most `size` items.

- **Input:** `items`, the list to split, and `size`, the most items that a batch can hold.
- **Output:** the batches, with the items in their original order. Only the last batch can be smaller than `size`. An empty list gives `[]`.
- If `size` isn't a whole number of 1 or more, throw a `RangeError`.
- Don't change the list that you're given.

```ts
toBatches(['ana', 'bo', 'cy'], 2); // [['ana', 'bo'], ['cy']]
```

**Constraints:** There are up to 10,000 items.

JavaScript has no linked list. Most of the time an array does the job.

When you'd want a linked list for its quick removals, look at `Map` first. It remembers the order keys were added, and it can drop any key without moving the rest. Deleting a key and setting it again moves it to the end, which is enough for a small "recently used" cache.

```ts
const recent = new Map([
  ['notes', 1],
  ['photos', 2],
  ['mail', 3],
]);

const opened = recent.get('notes');
recent.delete('notes');
recent.set('notes', opened ?? 0);

const [oldest] = recent.keys();
console.log([...recent.keys()], oldest);
```

```output
[ 'photos', 'mail', 'notes' ] photos
```

When you write your own, make the end of the list part of the type: `next: ListNode<T> | null`. TypeScript then won't let you read `node.next.value` until you've checked that there is a next node. Don't call the type `Node`, because browsers already have one for the elements on a page.

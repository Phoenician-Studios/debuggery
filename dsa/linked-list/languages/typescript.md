JavaScript has no linked list, and most of the time an array does the job.

If you want one because it removes items quickly, look at `Map` first. It remembers the order in which the keys were added, and it can delete any key without moving the others. When you delete a key and set it again, it goes to the end. That's enough for a small cache that knows what was used last:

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
console.log([...recent.keys()]);
console.log('Unused the longest:', oldest);
```

```output
[ 'photos', 'mail', 'notes' ]
Unused the longest: photos
```

When you write your own nodes, make the end of the list part of the type: `next: ListNode<T> | null`. TypeScript then doesn't let you read `node.next.value` before you've checked that there is a next node. Call the type something other than `Node`, because browsers already have a `Node` type, for the nodes of a page's document.

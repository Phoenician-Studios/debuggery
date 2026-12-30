JavaScript has no queue class. The closest thing is an array with `push` and `shift`, and that's fine for a short queue. `shift` may have to move every item that's left, so a long queue needs one of the builds above.

If you visit everything once and then don't need the queue anymore, you don't have to take items out at all. Go through the array with `for...of` while you add to it, because the loop also reaches the items that are added on the way. This one starts with one person and finds everybody who reports to them, directly or not:

```ts
const reports = new Map([
  ['Ana', ['Bo', 'Cy']],
  ['Bo', ['Dee']],
]);

const line = ['Ana'];
for (const person of line) {
  line.push(...(reports.get(person) ?? []));
}
console.log(line);
```

```output
[ 'Ana', 'Bo', 'Cy', 'Dee' ]
```

`push(...list)` is fine for short lists like these. A list with hundreds of thousands of items has more of them than a call can take as arguments, so add those in a loop.

The array keeps everybody who has been in it, so it needs memory for each item that was visited. A breadth-first search has to remember those anyway.

You also use queues that you don't see. The callbacks of timers wait in a task queue, and those of promises in the microtask queue. The event loop takes them from there.

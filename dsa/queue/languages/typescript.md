JavaScript has no queue. The closest is an array with `push` and `shift`, and that's fine while it stays short. `shift` may have to move every remaining item, so a long queue needs one of the builds above.

If you're going to visit everything once and then throw the queue away, don't take items out at all. Walk along the array while you add to it. `for...of` picks up items that arrive during the loop.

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

The array keeps everyone who has been through it, so this costs memory for each item visited. For breadth-first search you need that list of visited places anyway.

There's one queue you use without seeing it. Promise callbacks and timers wait in queues that the event loop empties between tasks.

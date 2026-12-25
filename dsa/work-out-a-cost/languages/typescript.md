In JavaScript, the loop that people overlook most often is the spread operator. `[...all, name]` copies everything that's already in the array, and in this example that happens for each of 100 names:

```ts
const names = Array.from({ length: 100 }, (_, i) => `name ${i}`);

let copied = 0;
names.reduce<string[]>((all, name) => {
  copied += all.length;
  return [...all, name];
}, []);
console.log('Names copied:', copied);
```

```output
Names copied: 4950
```

For 100 names, you won't notice it. For 100,000, it's 5 billion copies. Use `push` on an array that you created yourself, or `map`. The same goes for `{ ...all, [key]: value }`.

These methods contain a loop as well: `includes`, `indexOf`, `find`, `shift`, `unshift`, `splice`, `slice`, `Object.keys` and `JSON.stringify`. A `Set` or a `Map` can often replace the first three.

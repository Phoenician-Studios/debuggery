Spread inside a loop is the common one in JavaScript. `[...all, item]` copies everything so far, every time. This counts the copied items for 100 names.

```ts
const names = Array.from({ length: 100 }, (_, i) => `name ${i}`);

let copied = 0;
names.reduce<string[]>((all, name) => {
  copied += all.length;
  return [...all, name];
}, []);
console.log(copied);
```

```output
4950
```

For 100 names that's nothing. For 100,000 it's 5 billion copies. Use `push` on an array you made yourself, or `map`. The same goes for `{ ...all, [key]: value }`.

Other loops in disguise: `includes`, `indexOf`, `find`, `shift`, `unshift`, `splice`, `slice`, `Object.keys` and `JSON.stringify`. A `Set` or a `Map` replaces the first three.

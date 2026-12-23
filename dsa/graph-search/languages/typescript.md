JavaScript has no queue, and `shift()` on a long array is slow. The breadth-first build avoids it: `for...of` over an array keeps going when you push to it during the loop, so the array is the queue. It keeps every item until the end, and for a search that's no more than you've already stored in `cameFrom`.

On a grid, there's no map of connections to build. Work out the neighbours from the position. Objects and arrays make poor keys in a `Set`, because two that look the same are still different things. Turn the position into text or a number first.

```ts
const seen = new Set<unknown>();
seen.add([1, 2]);
console.log(seen.has([1, 2]));
seen.add('1,2');
console.log(seen.has(`${1},${2}`));
```

```output
false
true
```

For a very deep graph, swap the recursion for an array and `pop`. It visits neighbours in the opposite order, which rarely matters.

```ts
const links = new Map([
  ['a', ['b', 'c']],
  ['b', ['d']],
]);
const seen = new Set<string>();
const stack = ['a'];
while (stack.length > 0) {
  const node = stack.pop() as string;
  if (seen.has(node)) continue;
  seen.add(node);
  stack.push(...(links.get(node) ?? []));
}
console.log([...seen].join(' '));
```

```output
a c b d
```

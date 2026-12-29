JavaScript has no queue class, and `shift()` is slow on a long array. The breadth-first build doesn't need it. A `for...of` loop over an array also reaches the items that are pushed during the loop, so the array itself is the queue. It keeps all its items until the end, and that's no more than `cameFrom` stores anyway.

On a grid, you don't have to build a map of connections, because you can calculate the neighbors from the position. But don't put the position in a `Set` as an array or an object. Two of them with the same content are still two different objects. Convert the position to a string or a number first:

```ts
const seen = new Set<unknown>();
seen.add([1, 2]);
console.log('As an array:', seen.has([1, 2]));

seen.add(`${1},${2}`);
console.log('As a string:', seen.has(`${1},${2}`));
```

```output
As an array: false
As a string: true
```

For a very deep graph, replace the recursion with an array, and take the next node with `pop`. This visits the neighbors in the opposite order, which rarely matters. The spread syntax, `...`, passes every neighbor to `push` as an argument of its own. For a node with a few hundred thousand neighbors, use a loop instead, because that many arguments overflow the call stack:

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
console.log('Visited:', [...seen].join(' '));
```

```output
Visited: a c b d
```

JavaScript has no type for graphs, and you rarely need a class for one. A `Map` of arrays is enough. The data often arrives as a list of pairs, called an edge list, which you convert into such a map. In this example, each pair says who follows whom:

```ts
const follows: [string, string][] = [
  ['ana', 'bo'],
  ['ana', 'cy'],
  ['cy', 'ana'],
];

const graph = new Map<string, string[]>();
for (const [from, to] of follows) {
  const known = graph.get(from);
  if (known) known.push(to);
  else graph.set(from, [to]);
}
console.log('Ana follows:', graph.get('ana'));
console.log('Bo follows:', graph.get('bo') ?? []);
```

```output
Ana follows: [ 'bo', 'cy' ]
Bo follows: []
```

`bo` follows nobody, so the map has no entry for them, and `get` returns `undefined`. The `?? []` replaces that with an empty array. Without it, a loop over the result would throw a `TypeError`.

A search needs two things: the nodes that it still has to visit, and the ones that it has seen. In JavaScript, a single `Set` can be both. It keeps its items in the order in which you added them, and a loop over it also reaches the ones that are added on the way:

```ts
const graph = new Map([
  ['a', ['b', 'c']],
  ['b', ['d']],
  ['c', ['d']],
  ['d', ['a']],
]);

const seen = new Set(['a']);
for (const node of seen) {
  for (const next of graph.get(node) ?? []) seen.add(next);
}
console.log('Reached from a:', [...seen]);
```

```output
Reached from a: [ 'a', 'b', 'c', 'd' ]
```

Both `b` and `c` lead to `d`, but a `Set` holds it only once. If you use an array for the nodes to visit, check the `Set` before you add a node to the array, or `d` is visited twice.

Be careful with a plain object instead of a `Map`. It converts every key to a string, so node `1` becomes `'1'`, and it already has inherited properties such as `constructor`.

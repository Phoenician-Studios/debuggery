JavaScript has no graph type. You rarely need a class for one. A `Map` of arrays is a graph, and data often arrives as a list of pairs that you turn into one.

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
console.log(graph.get('ana'));
console.log(graph.get('bo') ?? []);
```

```output
[ 'bo', 'cy' ]
[]
```

`bo` follows nobody, so there's no entry. The `?? []` when reading is what keeps that from crashing. Writing `[...known, to]` is shorter than `push`, and it copies the whole list on every add.

A search is a list of places to go and a `Set` of places seen. Mark a node when you add it to the list. If you wait until you take it out, it can be added many times.

```ts
const graph = new Map([
  ['a', ['b', 'c']],
  ['b', ['d']],
  ['c', ['d']],
  ['d', ['a']],
]);

const seen = new Set(['a']);
// A Set can grow while you loop over it, and the loop picks up what you add.
for (const node of seen) {
  for (const next of graph.get(node) ?? []) seen.add(next);
}
console.log([...seen]);
```

```output
[ 'a', 'b', 'c', 'd' ]
```

Be careful with a plain object as the map. Its keys are always strings, so node `1` becomes `'1'`, and it already has names like `constructor` on it.

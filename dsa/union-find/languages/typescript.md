JavaScript has no union-find. When the items have names, use a `Map` instead of the array. An item that isn't in the map is its own leader, so you don't have to know all the items at the start. This example groups lamps that are connected to each other:

```ts
const parents = new Map<string, string>();

function find(item: string): string {
  let current = item;
  for (let parent = parents.get(current); parent !== undefined; parent = parents.get(current)) {
    const next = parents.get(parent) ?? parent;
    parents.set(current, next);
    current = next;
  }
  return current;
}

function union(a: string, b: string): void {
  const [from, to] = [find(a), find(b)];
  if (from !== to) parents.set(from, to);
}

const together = (a: string, b: string) => find(a) === find(b);

union('kitchen lamp', 'hall lamp');
union('hall lamp', 'porch lamp');
console.log('Kitchen and porch:', together('kitchen lamp', 'porch lamp'));
console.log('Kitchen and garden:', together('kitchen lamp', 'garden lamp'));
```

```output
Kitchen and porch: true
Kitchen and garden: false
```

This version shortens its paths, but it doesn't attach the smaller group to the larger one. An operation then costs O(log n) amortized instead of almost O(1). In an interview, that's fine if you say so.

To list the groups at the end, collect the items under their leader. Here, `leaders` holds what `find` returned for each name:

```ts
const leaders = new Map([
  ['ana', 'bo'],
  ['bo', 'bo'],
  ['cy', 'cy'],
]);
const groups = new Map<string, string[]>();
for (const [name, leader] of leaders) {
  const group = groups.get(leader);
  if (group) group.push(name);
  else groups.set(leader, [name]);
}
console.log([...groups.values()]);
```

```output
[ [ 'ana', 'bo' ], [ 'cy' ] ]
```

For millions of items with numbers, use an `Int32Array`. It takes four bytes for each of them.

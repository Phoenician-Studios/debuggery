JavaScript has nothing built in for this. Real items usually have names, so swap the array for a `Map`. An item that isn't in the map is its own leader, which means you don't need the full list up front.

```ts
const parents = new Map<string, string>();

function find(item: string): string {
  let leader = item;
  for (let next = parents.get(leader); next !== undefined; next = parents.get(leader)) {
    leader = next;
  }
  if (leader !== item) parents.set(item, leader);
  return leader;
}

function union(a: string, b: string): void {
  const [from, to] = [find(a), find(b)];
  if (from !== to) parents.set(from, to);
}

union('kitchen lamp', 'hall lamp');
union('hall lamp', 'porch lamp');
console.log(find('kitchen lamp') === find('porch lamp'));
console.log(find('kitchen lamp') === find('radio'));
```

```output
true
false
```

This one has path compression and no union by size, so it's a little slower in theory. For an interview that's a fair trade, as long as you mention it.

To list the groups at the end, collect the items under their leader.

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

With millions of numbered items, an `Int32Array` takes four bytes for each one and starts out filled with zeros.

JavaScript has no heap, so the first build is a sensible answer in an interview. Say what it costs, and that a heap would bring it down to O((V + E) log V).

If you may assume that there's a heap, your code looks like the example below. A sorted array takes the place of the heap here. Sorting it again after every add costs more than a real heap does, but the search around it is the same:

```ts
const roads = new Map<string, [string, number][]>([
  [
    'a',
    [
      ['b', 4],
      ['c', 1],
    ],
  ],
  ['c', [['b', 2]]],
]);

const best = new Map([['a', 0]]);
const waiting: [string, number][] = [['a', 0]];
while (waiting.length > 0) {
  const [place, distance] = waiting.shift()!;
  if (distance > (best.get(place) ?? Infinity)) {
    console.log(`Skipped ${place} at ${distance}`);
    continue;
  }
  for (const [next, length] of roads.get(place) ?? []) {
    const total = distance + length;
    if (total >= (best.get(next) ?? Infinity)) continue;
    best.set(next, total);
    waiting.push([next, total]);
    waiting.sort((x, y) => x[1] - y[1]);
  }
}
console.log('Distances from a:', best);
```

```output
Skipped b at 4
Distances from a: Map(3) { 'a' => 0, 'b' => 3, 'c' => 1 }
```

`b` was added twice, first with the direct road of length 4, and then with the way through `c`. The shorter one came out first, so the other is skipped.

Use `Infinity` for the places that haven't been reached. It's larger than every number, and it stays `Infinity` when you add something to it. Costs with decimals add up with small errors, so count money in cents.

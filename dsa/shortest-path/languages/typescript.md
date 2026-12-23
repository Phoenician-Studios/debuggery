JavaScript has no heap, so the first build is a sensible answer in an interview. Say what it costs, and that a heap would bring it down to O((V + E) log V).

If you may assume a heap, this is the shape of it. Here a sorted array stands in for the heap. Adding to it moves items along, so it doesn't have a heap's cost, but the search around it is the same.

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
    const longer = distance + length;
    if (longer >= (best.get(next) ?? Infinity)) continue;
    best.set(next, longer);
    waiting.push([next, longer]);
    waiting.sort((x, y) => x[1] - y[1]);
  }
}
console.log(best);
```

```output
Skipped b at 4
Map(3) { 'a' => 0, 'b' => 3, 'c' => 1 }
```

Start distances at `Infinity`. It's larger than every number, and adding to it gives `Infinity` again, so nothing overflows. Decimal costs add up with tiny errors. For money, count in cents.

These are the costs that you'll need most often in JavaScript:

| Operation            | Cost                       |
| -------------------- | -------------------------- |
| `push`, `pop`        | O(1), amortized            |
| `map.get`, `set.has` | O(1) on average            |
| `sort`               | O(n log n), worst case too |
| `includes`, `find`   | O(n)                       |

The language specification only asks for `Map` and `Set` to be faster than O(n) on average. In practice, the engines of all major browsers and of Node.js use a hash table.

An average can also hide slow requests. This example compares the average of ten response times with the median and the slowest one:

```ts
const milliseconds = [40, 45, 38, 41, 2900, 44, 39, 42, 40, 43];
const sorted = milliseconds.toSorted((a, b) => a - b);
const average = milliseconds.reduce((sum, ms) => sum + ms, 0) / milliseconds.length;

console.log('Average:', average, 'ms');
console.log('Median:', (sorted[4] + sorted[5]) / 2, 'ms');
console.log('Slowest:', sorted.at(-1), 'ms');
```

```output
Average: 327.2 ms
Median: 41.5 ms
Slowest: 2900 ms
```

No request took anything like 327 ms. Nine were fast, and one took almost three seconds.

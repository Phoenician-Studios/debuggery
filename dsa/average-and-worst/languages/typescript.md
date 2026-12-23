The costs you'll quote most in JavaScript:

| Operation            | Cost                       |
| -------------------- | -------------------------- |
| `push`, `pop`        | O(1), amortized            |
| `map.get`, `set.has` | O(1) on average            |
| `sort`               | O(n log n), worst case too |
| `includes`, `find`   | O(n)                       |

The language's specification only asks for `Map` and `Set` to be faster than O(n) on average. In practice every engine uses a hash table.

An average hides the slow ones. This sorts ten response times and looks at the middle and the end.

```ts
const milliseconds = [40, 45, 38, 41, 2900, 44, 39, 42, 40, 43];
const sorted = milliseconds.toSorted((a, b) => a - b);

const average = milliseconds.reduce((sum, ms) => sum + ms, 0) / milliseconds.length;
console.log(`average ${average}, middle ${sorted[5]}, slowest ${sorted.at(-1)}`);
```

```output
average 327.2, middle 42, slowest 2900
```

No request took anything like 327 ms. Nine were fast and one was terrible.

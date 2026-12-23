Going too deep throws `RangeError`. The limit depends on the engine and on how much each call holds, and it's often around ten thousand calls.

```ts
const depth = (n: number): number => (n === 0 ? 0 : 1 + depth(n - 1));

console.log(depth(1000));
try {
  console.log(depth(10_000_000));
} catch (error) {
  console.log((error as Error).name);
}
```

```output
1000
RangeError
```

A generator makes items one at a time, so you can work through many without holding them all. Here's a sum over a million numbers with no array.

```ts
function* upTo(last: number): Generator<number> {
  for (let n = 1; n <= last; n += 1) yield n;
}

let sum = 0;
for (const n of upTo(1_000_000)) sum += n;
console.log(sum);
```

```output
500000500000
```

For large lists of numbers, typed arrays such as `Uint8Array` use exactly one, two, four or eight bytes for each.

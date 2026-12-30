If a function calls itself too often, the call stack is full and JavaScript throws an error, which is a `RangeError` in Chrome, Safari and Node.js, and an `InternalError` in Firefox. The limit depends on the engine and on how much each call has to keep, and it's often around ten thousand calls:

```ts
const depth = (n: number): number => (n === 0 ? 0 : 1 + depth(n - 1));

console.log('1,000 calls deep:', depth(1000));
try {
  depth(10_000_000);
} catch {
  console.log('10 million calls deep: stack overflow');
}
```

```output
1,000 calls deep: 1000
10 million calls deep: stack overflow
```

To go through many items without storing them all, use a generator, which creates one at a time. This one adds up a million numbers without an array:

```ts
function* upTo(last: number): Generator<number> {
  for (let n = 1; n <= last; n += 1) yield n;
}

let sum = 0;
for (const n of upTo(1_000_000)) sum += n;
console.log('Sum:', sum);
```

```output
Sum: 500000500000
```

If you do have to store millions of numbers, use a typed array. A `Uint8Array`, for example, takes exactly one byte for each.

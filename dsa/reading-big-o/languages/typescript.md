A step isn't always something you can see. Array methods are loops, so `filter` and then `map` goes through the items twice. That's 2n steps, and still O(n).

```ts
let calls = 0;
const prices = [4, 25, 12, 40, 8];

const labels = prices
  .filter((price) => {
    calls += 1;
    return price > 10;
  })
  .map((price) => {
    calls += 1;
    return `$${price}`;
  });

console.log(labels, calls);
```

```output
[ '$25', '$12', '$40' ] 8
```

So merging two passes into one doesn't change the Big O. Do it if the code gets clearer or if you've measured that it matters.

When you do measure, run the code many times first. The engine makes code faster once it has run for a while, so the first run is the slowest.

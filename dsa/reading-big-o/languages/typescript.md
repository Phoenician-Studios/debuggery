In TypeScript, many steps are hidden in array methods, because `filter`, `map`, `includes` and most of the others are loops. If you call `filter` and then `map`, your code makes two passes. This example counts how often the two functions are called for five prices:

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

console.log('Labels:', labels);
console.log('Function calls:', calls);
```

```output
Labels: [ '$25', '$12', '$40' ]
Function calls: 8
```

That's at most 2n calls, which is still O(n). Merging the two passes into one doesn't change the Big O, so do it only if the code gets clearer, or if you've measured that it matters.

When you measure, run the code many times first. The engine compiles code that runs often into a faster version, so the first run is usually the slowest.

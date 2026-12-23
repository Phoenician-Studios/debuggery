JavaScript has no binary search. `indexOf`, `includes` and `find` all start at the front, even when the list is sorted. For short lists that's fine, and often faster.

Write it once as a function that takes the question, like the second build, and test it on an empty list, one item and two items.

`Math.floor` matters here. Division gives you 2.5, and `items[2.5]` is `undefined` with no error. You'll also see `>> 1` or `>>> 1`, which divide by two and round down.

```ts
const items = [10, 20, 30, 40];
const middle = (0 + 3) / 2;
console.log(items[middle], items[Math.floor(middle)], items[3 >> 1]);
```

```output
undefined 20 20
```

Make sure the list is sorted the way you compare. A plain `sort()` puts numbers in text order, and a binary search on that quietly gives wrong answers.

```ts
console.log([100, 9, 25].sort());
console.log([100, 9, 25].sort((a, b) => a - b));
```

```output
[ 100, 25, 9 ]
[ 9, 25, 100 ]
```

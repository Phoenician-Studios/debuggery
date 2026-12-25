JavaScript has no binary search. `indexOf`, `includes` and `find` all start at the front, even if the list is sorted. For a short list that's fine, and often faster.

When you need one, write it as a function that takes the question, like the second build. Test it with an empty list, with one item and with two.

Don't forget `Math.floor`. Half of 3 is 1.5, there's no item at position 1.5, and JavaScript returns `undefined` without an error. In other people's code you'll also see `>> 1`, which divides by two and rounds down:

```ts
const items = [10, 20, 30, 40];
const half = (0 + 3) / 2;
console.log('Position 1.5:', items[half]);
console.log('Rounded down:', items[Math.floor(half)]);
console.log('With >> 1:', items[3 >> 1]);
```

```output
Position 1.5: undefined
Rounded down: 20
With >> 1: 20
```

The list has to be sorted in the same way as your search compares. A plain `sort()` puts numbers in the order of their text, where 100 comes before 25. A binary search in that list misses numbers without an error, so pass a function that compares numbers:

```ts
console.log('As text:', [100, 9, 25].sort());
console.log(
  'As numbers:',
  [100, 9, 25].sort((a, b) => a - b),
);
```

```output
As text: [ 100, 25, 9 ]
As numbers: [ 9, 25, 100 ]
```

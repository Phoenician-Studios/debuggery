JavaScript has no sorted map or sorted set. A `Map` keeps its keys in the order in which you added them.

The closest thing is a sorted array with a binary search. Finding the place for a new value is O(log n). Inserting it there is O(n), because everything after it moves, but arrays move their items fast, so this works well up to many thousands of values:

```ts
/** The first index whose value isn't smaller than the target. */
function lowerBound(sorted: readonly number[], target: number): number {
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (sorted[middle] < target) low = middle + 1;
    else high = middle;
  }
  return low;
}

const bookings = [900, 1100, 1530, 1700];
bookings.splice(lowerBound(bookings, 1300), 0, 1300);
console.log(bookings);
console.log('First from 3 pm on:', bookings[lowerBound(bookings, 1500)]);
```

```output
[ 900, 1100, 1300, 1530, 1700 ]
First from 3 pm on: 1530
```

If you collect all the values first and only read them afterward, sort them once at the end. Then you don't need a tree at all.

In interviews, the tree is usually given to you as nodes with `left` and `right`. Most answers are a short recursive function, which calls itself on both children. The type `TreeNode | null` reminds you to handle the empty case first.

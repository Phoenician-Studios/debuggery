JavaScript has no sorted map or sorted set. `Map` keeps the order you added things in, whatever their size.

The closest thing is a sorted array with a binary search. Finding a place is O(log n), and inserting there is O(n) because the rest moves over. That's a fast kind of moving, so it holds up well into the thousands.

```ts
/** The first position whose value isn't smaller than the target. */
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
console.log(`First one after 3 pm: ${bookings[lowerBound(bookings, 1500)]}`);
```

```output
[ 900, 1100, 1300, 1530, 1700 ]
First one after 3 pm: 1530
```

If everything arrives first and gets read later, sort once at the end and skip the tree.

In interviews the tree is usually given to you as nodes with `left` and `right`. Most answers are a short function that calls itself on both sides, and `node: TreeNode | null` reminds you to handle the empty case first.

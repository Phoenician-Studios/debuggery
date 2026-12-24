A `Map` is the notebook. When the answer depends on two things, join them into one key, because an array or object as a key never matches another one that looks the same.

This finds the length of the **longest common subsequence** of two words: the most letters they share in the same order, whether or not those are side by side.

```ts
function longestShared(a: string, b: string): number {
  const known = new Map<string, number>();
  const longest = (i: number, j: number): number => {
    if (i === a.length || j === b.length) return 0;
    const key = `${i},${j}`;
    const answer = known.get(key);
    if (answer !== undefined) return answer;
    const best =
      a[i] === b[j] ? longest(i + 1, j + 1) + 1 : Math.max(longest(i + 1, j), longest(i, j + 1));
    known.set(key, best);
    return best;
  };
  return longest(0, 0);
}

console.log(longestShared('planets', 'plates'));
```

```output
5
```

Compare with `undefined`, as above. `if (answer)` treats a stored 0 as missing and works it out again.

For a table with rows, don't use `fill` with an array. It puts the same row in every place.

```ts
const shared = Array(2).fill([0, 0]);
shared[0][0] = 9;
console.log(shared);

const separate = Array.from({ length: 2 }, () => [0, 0]);
separate[0][0] = 9;
console.log(separate);
```

```output
[ [ 9, 0 ], [ 9, 0 ] ]
[ [ 9, 0 ], [ 0, 0 ] ]
```

A recursion about ten thousand calls deep throws `RangeError`. Use a table for large inputs.

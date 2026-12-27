In TypeScript, store the answers in a `Map`. When an answer depends on two things, join them into one text key. An array or an object doesn't work as the key, because a `Map` doesn't find another one with the same content.

This example finds the length of the **longest common subsequence** of two words, which is the largest number of letters that they share in the same order. The letters don't have to be next to each other:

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

console.log('Letters shared by planets and plates:', longestShared('planets', 'plates'));
```

```output
Letters shared by planets and plates: 5
```

Compare the stored answer with `undefined`, as the example does. `if (answer)` would treat a stored 0 as missing and calculate it again every time.

For a table with rows, don't call `fill` with an array, because it puts the same row in every place. A change in one row then shows up in all of them. `Array.from` creates a new row each time:

```ts
const shared = Array(2).fill([0, 0]);
shared[0][0] = 9;
console.log('With fill:', shared);

const separate = Array.from({ length: 2 }, () => [0, 0]);
separate[0][0] = 9;
console.log('With Array.from:', separate);
```

```output
With fill: [ [ 9, 0 ], [ 9, 0 ] ]
With Array.from: [ [ 9, 0 ], [ 0, 0 ] ]
```

A recursion that goes about ten thousand calls deep can cause a stack overflow. For inputs that large, use a table.

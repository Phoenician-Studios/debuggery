> A **comparator** is a function that tells `sort` which of two items comes first. It takes both items and returns a number.

The sign of that number decides:

- Below zero: `a` comes first.
- Above zero: `b` comes first.
- Zero: they're equal, so they keep the order they had. A sort that does this is called **stable**, and JavaScript's has to be.

```ts
const scores = [82, 9, 100];
console.log(scores.toSorted((a, b) => a - b));
console.log(scores.toSorted((a, b) => b - a));
console.log(scores.toSorted());
```

```output
[ 9, 82, 100 ]
[ 100, 82, 9 ]
[ 100, 82, 9 ]
```

Subtracting gives a comparator for numbers. The last line has no comparator, and the result only looks like it's sorted downwards. Without one, `sort` turns every item into text and compares the text, and `'100'` comes before `'82'` for the same reason "apple" comes before "bat".

## Sorting text

Comparing with `<` puts every capital letter before every small one. `localeCompare` orders words the way a reader expects.

```ts
const names = ['bo', 'Cy', 'ana'];
console.log(names.toSorted());
console.log(names.toSorted((a, b) => a.localeCompare(b)));
```

```output
[ 'Cy', 'ana', 'bo' ]
[ 'ana', 'bo', 'Cy' ]
```

## Breaking ties

When the first comparison gives 0, `||` moves on to the next one, because 0 is falsy. You can chain as many rules as you need.

```ts
const players = [
  { name: 'Cy', points: 3 },
  { name: 'Ana', points: 3 },
  { name: 'Bo', points: 8 },
];
const table = players.toSorted((a, b) => b.points - a.points || a.name.localeCompare(b.name));
console.log(table.map((player) => player.name));
```

```output
[ 'Bo', 'Ana', 'Cy' ]
```

## sort changes the array

`sort` reorders the array you call it on and returns that same array. If someone else is using it, they'll see the new order. `toSorted` returns a sorted copy and is the safer habit. In older code you'll see `[...items].sort(...)`, which does the same.

Sorting is also a way to make a harder problem easy. Once items are in order, the ones that are related sit next to each other, and one pass can often finish the job. It costs O(n log n), which is worth saying when an interviewer asks.

## Explain it

Answer out loud before you open the points: **what does `[10, 9, 1].sort()` return, and why?**

<details>
<summary>What a good answer covers</summary>

- `[1, 10, 9]`. Without a comparator, `sort` turns every item into text and compares the text.
- Pass a comparator, such as `(a, b) => a - b`. A negative result puts `a` first, a positive one puts `b` first, and 0 keeps their order.
- Keeping the order of equal items is called being stable, and JavaScript's sort has to be.
- `sort` changes the array itself. `toSorted` returns a sorted copy.
- Sorting n items takes O(n log n) time.

</details>

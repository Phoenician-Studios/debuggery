> A **comparator** is a function that tells `sort` which of two items comes first. It takes both items and returns a number.

JavaScript lets you leave the comparator out. `sort` then converts every item to a string and compares the strings, which gives the right order for some lists and a wrong one for others. An interviewer who asks what `[10, 9, 1].sort()` returns wants to know whether you've been caught by it.

With a comparator, the sign of the number decides:

- **Below zero:** `a` comes first.
- **Above zero:** `b` comes first.
- **Zero:** they rank the same, and keep the order they had. A sort that does this is called **stable**, and JavaScript's has to be.

For numbers, you only have to subtract. This program sorts the scores of a test in ascending order, in descending order, and then without a comparator:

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

The last line only looks as if it were sorted in descending order. As strings, `'100'` comes before `'82'` for the same reason that "apple" comes before "bat": the first character decides, and 1 comes before 8.

## Sorting text

For text, sorting without a comparator goes by the code of each character, which puts the capital letters from A to Z before all the lowercase ones. `localeCompare` orders words the way a reader expects:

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

A league table is sorted by points, and players with the same number of points are listed by name. You can write such rules one after another with `||`. If the first comparison gives 0, `||` moves on to the next one, because 0 is falsy:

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

Always decide what should happen with ties. If nothing decides, the order depends on how the items arrived, and a list from a server can arrive in a different order each time.

## sort changes the array

`sort` reorders the array that you call it on, and returns that same array. If other code uses it as well, it sees the new order too. `toSorted` returns a sorted copy and leaves the original alone, so it's the safer habit. In older code, you'll see `[...items].sort(...)`, which does the same.

## Sorting as a step toward a solution

Sorting often makes a harder problem easy. Once the items are in order, related ones sit next to each other, and a single pass can finish the job. That's how you find duplicates, or meetings that overlap. It costs O(n log n) time, which is worth saying when an interviewer asks.

## Explain it

Answer out loud before you open the points: **what does `[10, 9, 1].sort()` return, and why?**

<details>
<summary>What a good answer covers</summary>

- `[1, 10, 9]`. Without a comparator, `sort` converts every item to a string and compares the strings.
- Pass a comparator, such as `(a, b) => a - b`. A negative result puts `a` first, a positive one puts `b` first, and 0 keeps their order.
- Keeping the order of equal items is called being stable, and JavaScript's sort has to be.
- `sort` changes the array itself. `toSorted` returns a sorted copy.
- Sorting n items takes O(n log n) time.

</details>

## kinds

In JavaScript it's the array, which grows as you add to it. In TypeScript, its type says what it holds, such as `number[]`.

## reading

```ts
const degrees: number[] = [18, 21, 19];
degrees[1] = 22;
degrees.push(17);

console.log(degrees);
console.log(degrees[0], degrees.at(-1), degrees.length);
console.log(degrees[10]);
```

```output
[ 18, 22, 19, 17 ]
18 17 4
undefined
```

`at(-1)` gives you the last item. If you read an index that doesn't exist, you get `undefined` and no error, so a wrong index only shows up later, when something else fails. TypeScript doesn't warn you either, unless the compiler option `noUncheckedIndexedAccess` is on.

## selecting

```ts
const degrees = [18, 21, 19, 25];

console.log(degrees.filter((d) => d > 20));
console.log(degrees.map((d) => (d * 9) / 5 + 32));
console.log(degrees.reduce((total, d) => total + d, 0));

console.log(degrees.find((d) => d > 20));
console.log(
  degrees.some((d) => d > 24),
  degrees.every((d) => d > 24),
);
```

```output
[ 21, 25 ]
[ 64.4, 69.8, 66.2, 77 ]
83
21
true false
```

All of these take a function and call it for the items. `filter` keeps the items for which it returns true, `map` calculates a new value from every item, and `reduce` combines them all into a single value.

`find` returns the first match, or `undefined` if there isn't one. `some` asks whether at least one item fits, and `every` asks whether all of them do.

The 0 at the end of `reduce` is the value that it starts with. Always pass one, because without it, `reduce` throws an error for an empty array. You may not think of that case until a customer opens an empty cart.

## part

```ts
const week = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

console.log(week.slice(0, 5));
console.log(week.slice(5));
console.log(week.slice(-2));
```

```output
[ 'Mon', 'Tue', 'Wed', 'Thu', 'Fri' ]
[ 'Sat', 'Sun' ]
[ 'Sat', 'Sun' ]
```

`slice` returns a new array. Without a second index, it goes to the end, and a negative index counts from the end.

## sharing

```ts
const monday = ['Ana', 'Bo'];
const tuesday = monday;
tuesday.push('Cy');
console.log('Monday:', monday);

const wednesday = [...monday];
wednesday.push('Di');
console.log('Monday:', monday);
```

```output
Monday: [ 'Ana', 'Bo', 'Cy' ]
Monday: [ 'Ana', 'Bo', 'Cy' ]
```

`[...monday]` creates a new array with the same items. The lesson on [references](/lessons/references) explains in detail what is shared and what isn't.

## changing

```ts
const trees = ['oak', 'ash', 'birch'];
const sorted = trees.toSorted();
console.log(trees, sorted);

const degrees = [18, 9, 21];
degrees.sort((a, b) => a - b);
console.log(degrees);
```

```output
[ 'oak', 'ash', 'birch' ] [ 'ash', 'birch', 'oak' ]
[ 9, 18, 21 ]
```

| Changes the array            | Returns a new one         |
| ---------------------------- | ------------------------- |
| `push`, `pop`                | `concat`, `[...items, x]` |
| `shift`, `unshift`, `splice` | `slice`, `toSpliced`      |
| `sort`                       | `toSorted`                |
| `reverse`                    | `toReversed`              |

The numbers were sorted with a function that compares two of them. Without it, `sort` and `toSorted` compare the items as strings, and 18 comes before 9. [Sorting with a comparator](/lessons/sorting) explains how such a function works.

## comparing

```ts
const first = [1, 2];
const second = [1, 2];

console.log(first === second);
console.log(first.length === second.length && first.every((item, i) => item === second[i]));
```

```output
false
true
```

`===` answers the first question. For the second one, JavaScript has nothing built in, so you compare the lengths and then the items.

## fixed

```ts
const park: readonly [number, number] = [3, 4];
const [x, y] = park;
// park[0] = 5; doesn't compile

console.log('x:', x, 'y:', y);
```

```output
x: 3 y: 4
```

`[number, number]` is a **tuple** type: an array with a fixed length and a type for each item. `readonly` keeps the items from changing. Taking the items out with `[x, y]` is called **destructuring**.

Only the type checker knows about all this. While the code runs, a tuple is an ordinary array, and `Object.freeze` is what stops changes there.

## costs

So don't take items from the front of a long array with `shift` in a loop. If you often ask whether something is in the list, use a [Set](/lessons/maps-and-sets), which finds it without checking every item. [Arrays in TypeScript](/dsa/dynamic-array#typescript) shows how an array grows.

## explaining

Answer out loud before you open the points: **what's the difference between `sort` and `toSorted`, and when does it matter?**

<details>
<summary>What a good answer covers</summary>

- `sort` changes the array and returns the same one. `toSorted` returns a new array and leaves the original as it was.
- Assigning an array or passing it to a function doesn't copy it, so other code may use the same one.
- That code sees the new order after a `sort`, which it probably doesn't expect.
- Use `toSorted`, or copy the array first, unless you know that no other code uses the array.

</details>

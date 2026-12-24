> An **array** is an ordered list of values that you read by position, starting at 0. In JavaScript an array grows as you add to it, and in TypeScript its type says what it holds, such as `number[]`.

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

Reading a position that isn't there gives `undefined`, without an error. TypeScript doesn't warn you either, unless `noUncheckedIndexedAccess` is on in its settings. `at(-1)` is the last item.

## map, filter and reduce

These take a function and call it for each item. `map` changes every item, `filter` keeps some of them, and `reduce` combines them all into one value.

```ts
const prices = [4, 12, 30];

console.log(prices.map((price) => price * 2));
console.log(prices.filter((price) => price > 10));
console.log(prices.reduce((total, price) => total + price, 0));

console.log(prices.find((price) => price > 10));
console.log(
  prices.some((price) => price > 20),
  prices.every((price) => price > 20),
);
```

```output
[ 8, 24, 60 ]
[ 12, 30 ]
46
12
true false
```

`find` gives the first match, or `undefined`. The 0 at the end of `reduce` is the starting value. Leave it out and an empty array throws an error.

## Part of an array

`slice(start, end)` returns the items from position `start` up to, but not including, `end`.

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

A range that includes its start and not its end is called **half-open**. It has two advantages. The length is `end - start`, and the next range begins where this one ended: `slice(0, 5)` and `slice(5)` together give every day once.

Being one position too far or too short is an **off-by-one error**. The usual causes are `<=` where a loop needs `<`, and a 1 added or taken away for a range that didn't need it. Check the first and the last item by hand.

## Two names, one array

`=` never copies an array. Both variables refer to the same one, so a change through one shows up in the other. `[...items]` makes a copy.

```ts
const monday = ['Ana', 'Bo'];
const tuesday = monday;
tuesday.push('Cy');
console.log(monday);

const wednesday = [...monday];
wednesday.push('Di');
console.log(monday);
```

```output
[ 'Ana', 'Bo', 'Cy' ]
[ 'Ana', 'Bo', 'Cy' ]
```

The copy is shallow: the new array has the same items in it. If those are objects, both arrays still share them. `structuredClone` copies everything.

## Which methods change the array

Because arrays are shared so easily, it matters whether a method changes the array or returns a new one.

| Changes the array            | Returns a new one         |
| ---------------------------- | ------------------------- |
| `push`, `pop`                | `concat`, `[...items, x]` |
| `shift`, `unshift`, `splice` | `slice`, `toSpliced`      |
| `sort`                       | `toSorted`                |
| `reverse`                    | `toReversed`              |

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

Without a function, `sort` and `toSorted` compare items as text, and 18 comes before 9. So always give them one for numbers. [Sorting with a comparator](/#/lessons/sorting) explains how to do it right.

## Comparing arrays

`===` asks whether both sides refer to the same array. Two arrays with the same items aren't equal by it, so you compare them item by item.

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

[Arrays in TypeScript](/#/dsa/dynamic-array/typescript) shows how an array grows, and what each operation costs.

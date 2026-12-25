> An **array** is an ordered list of values that you read by position, starting at 0. In JavaScript an array grows as you add to it, and in TypeScript its type says what it holds, such as `number[]`.

Most of the data that you work with comes as a list: search results, messages, the lines of an order. Much of everyday JavaScript consists of taking such a list and turning it into another one, and arrays have a method for nearly every step.

This program keeps the temperatures of a few days. It corrects one, adds another, and reads some of them back:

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

`at(-1)` gives you the last item. If you read a position that doesn't exist, you get `undefined` and no error, so a wrong position only shows up later, when something else fails. TypeScript doesn't warn you either, unless the setting `noUncheckedIndexedAccess` is on.

## map, filter and reduce

These three take a function and call it for each item. `map` changes every item, `filter` keeps some of them, and `reduce` combines them all into a single value. Here they work on a list of prices, together with three methods that answer a question about the list:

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

`find` returns the first match, or `undefined` if there isn't one. `some` asks whether at least one item fits, and `every` asks whether all of them do.

The 0 at the end of `reduce` is the value that it starts with. Always pass one, because without it, `reduce` throws an error for an empty array. That's a case that you may not think of until a customer opens an empty cart.

## Part of an array

`slice(start, end)` returns the items from position `start` up to `end`, without the one at `end`. That's how you split a week into working days and a weekend:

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

A range that includes its start and not its end is called **half-open**, and it has two advantages. Its length is simply `end - start`, and the next range begins where this one ended, so `slice(0, 5)` and `slice(5)` together give you every day exactly once.

Being one position too far or too short is an **off-by-one error**. It usually comes from `<=` where a loop needs `<`, or from adding 1 to the end of a range that didn't need it. When you work with positions, check the first and the last item by hand.

## Which methods change the array

When you assign an array to another variable, or pass it to a function, no array is copied. Both sides refer to the same one, so a change on one side is visible on the other. The lesson on [references](/#/lessons/references) explains that in detail. It's the reason why you should know which methods change the array and which ones return a new one:

| Changes the array            | Returns a new one         |
| ---------------------------- | ------------------------- |
| `push`, `pop`                | `concat`, `[...items, x]` |
| `shift`, `unshift`, `splice` | `slice`, `toSpliced`      |
| `sort`                       | `toSorted`                |
| `reverse`                    | `toReversed`              |

If the array came from somewhere else, use a method from the right column. The code that gave it to you probably doesn't expect it to change. You can also make a copy first, with `[...items]`, and change that.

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

The numbers were sorted with a function that compares two of them. Without it, `sort` and `toSorted` compare the items as text, and 18 comes before 9. [Sorting with a comparator](/#/lessons/sorting) explains how such a function works.

## Comparing arrays

`===` asks whether both sides refer to the same array. Two arrays with the same items are still two arrays, so to find out whether their contents are equal, you compare them item by item:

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

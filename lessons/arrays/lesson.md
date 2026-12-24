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

## Which methods change the array

If two parts of your code hold the same array, a change by one shows up in the other. So it matters whether a method changes the array or returns a new one.

| Changes the array            | Returns a new one         |
| ---------------------------- | ------------------------- |
| `push`, `pop`                | `concat`, `[...items, x]` |
| `shift`, `unshift`, `splice` | `slice`, `toSpliced`      |
| `sort`                       | `toSorted`                |
| `reverse`                    | `toReversed`              |

```ts
const original = [3, 1, 2];
const sorted = original.toSorted();
console.log(original, sorted);

original.sort();
console.log(original);
```

```output
[ 3, 1, 2 ] [ 1, 2, 3 ]
[ 1, 2, 3 ]
```

`sort` compares items as text unless you give it a function, so `[10, 9].sort()` stays `[10, 9]`. [Sorting with a comparator](#/lessons/sorting) explains how to do it right.

## Comparing arrays

`===` asks whether both sides refer to the same array. Two arrays with the same items aren't equal by it.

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

[Arrays in TypeScript](#/dsa/dynamic-array/typescript) shows how an array grows, and what each operation costs.

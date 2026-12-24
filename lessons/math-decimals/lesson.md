> A **floating-point number** is how computers usually store fractions: with a fixed number of binary digits. Many decimals, such as 0.1, don't fit exactly and are rounded to the nearest number that does.

A test adds 0.1 and 0.2, expects 0.3, and fails. Nothing is wrong with your code or with JavaScript. It comes from how computers store fractions.

Try to write 1/3 as a decimal. You get 0.3333 and so on, and wherever you stop, it's slightly off. Computers have the same trouble with 1/10, because they write fractions in binary, out of halves, quarters, eighths and so on.

```ts
console.log(0.1 + 0.2);
console.log(0.1 + 0.2 === 0.3);
console.log((0.1).toFixed(20));
console.log(0.5 + 0.25 === 0.75);
```

```output
0.30000000000000004
false
0.10000000000000000555
true
```

The third line shows more of what's really stored for 0.1: the closest value that fits in 64 bits. A half and a quarter can be stored exactly, so the last sum is right. Java's `double` and Python's `float` store numbers in the same format and give the same answers.

## Small errors add up

Each step here is off by a tiny amount. The loop should run ten times.

```ts
let steps = 0;
for (let progress = 0; progress < 1; progress += 0.1) steps += 1;
console.log(steps);

const marks = Array.from({ length: 10 }, (_, index) => index / 10);
console.log(marks.length, marks.at(-1));
```

```output
11
10 0.9
```

After ten additions `progress` is 0.9999999999999999, which is still below 1, so the loop runs once more. The second version counts in whole numbers and divides at the end, and nothing builds up.

## Comparing

Checking a calculated decimal with `===` is asking for trouble. Ask whether the two numbers are close enough, and choose what "close enough" means for the thing you're measuring.

```ts
const isClose = (a: number, b: number, tolerance: number) => Math.abs(a - b) <= tolerance;
console.log(isClose(0.1 + 0.2, 0.3, 0.000001));
console.log(isClose(20.4, 20.9, 0.1));
```

```output
true
false
```

Test libraries have this built in. In Vitest and Jest it's `toBeCloseTo`.

## Money

Money has to be exact, so count it in the smallest unit. $10.00 becomes 1000 cents, and whole numbers add up exactly.

Division can still leave something over. Three people can't split 1000 cents evenly, and rounding each share would lose a cent. Give the leftover cents out one at a time, using a remainder.

```ts
function split(cents: number, people: number): number[] {
  const share = Math.floor(cents / people);
  const leftOver = cents % people;
  return Array.from({ length: people }, (_, index) => share + (index < leftOver ? 1 : 0));
}
console.log(split(1000, 3));
console.log(split(1000, 3).reduce((sum, share) => sum + share, 0));
```

```output
[ 334, 333, 333 ]
1000
```

In a database, use an integer or a `DECIMAL` column for money. In Java, use `BigDecimal` or a `long` of cents.

## Big whole numbers

A JavaScript number is the same 64-bit type even when it has no decimals, so whole numbers also have a limit. Past `Number.MAX_SAFE_INTEGER`, some can't be stored any more.

```ts
const limit = Number.MAX_SAFE_INTEGER;
console.log(limit);
console.log(limit + 1 === limit + 2);
```

```output
9007199254740991
true
```

Two different ids can end up equal that way. It's why APIs often send very long ids as text.

**Try it:** split 1000 cents between 7 people. Before you run it, work out how many of them pay the extra cent.

## Explain it

Answer out loud before you open the points: **why isn't `0.1 + 0.2` equal to `0.3`, and how do you store money?**

<details>
<summary>What a good answer covers</summary>

- Computers store fractions in binary with a fixed number of digits. 0.1 doesn't fit exactly, so it's rounded.
- The small errors add up, and the sum isn't the number closest to 0.3.
- Compare calculated decimals by asking whether they're close enough.
- Store money as whole cents, or in a decimal type such as `DECIMAL` or `BigDecimal`.
- When you divide money, decide who gets the cents that are left over.

</details>

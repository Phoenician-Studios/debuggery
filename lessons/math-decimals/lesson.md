> A **floating-point number** is a number stored in binary as a fixed number of digits and an exponent, which says where the point goes. Many decimals, such as 0.1, don't fit exactly and are rounded to the nearest number that does.

Many people first meet this in a test that adds 0.1 and 0.2, expects 0.3 and fails. Nothing is wrong with your code or with the language. The rounding is so small that it stays invisible in most programs, and then it turns up in a comparison, in a loop or on an invoice that's off by a cent.

## Why 0.1 isn't exactly 0.1

Try to write 1/3 as a decimal. You get 0.3333 and so on, and wherever you stop, the number is slightly off. Computers have the same problem with 1/10, because they build fractions out of halves, quarters, eighths and so on:

```ts
console.log('0.1 + 0.2:', 0.1 + 0.2);
console.log('0.1 + 0.2 is 0.3:', 0.1 + 0.2 === 0.3);
console.log('0.1 with 20 digits:', (0.1).toFixed(20));
console.log('0.5 + 0.25 is 0.75:', 0.5 + 0.25 === 0.75);
```

```output
0.1 + 0.2: 0.30000000000000004
0.1 + 0.2 is 0.3: false
0.1 with 20 digits: 0.10000000000000000555
0.5 + 0.25 is 0.75: true
```

The third line shows more of what's really stored for 0.1, which is the closest value that fits in 64 bits. A half and a quarter fit exactly, so the last sum is right. Java's `double` and Python's `float` use the same format and give the same answers.

## Small errors add up

A progress bar should move from 0 to 1 in ten steps. The first version adds 0.1 each time, and the second counts in integers and divides at the end:

```ts
let steps = 0;
for (let progress = 0; progress < 1; progress += 0.1) steps += 1;
console.log('Steps when adding 0.1:', steps);

const marks = Array.from({ length: 10 }, (_, index) => index / 10);
console.log('Steps when counting:', marks.length);
```

```output
Steps when adding 0.1: 11
Steps when counting: 10
```

After ten additions, `progress` is 0.9999999999999999. That's still below 1, so the loop runs once more. In the second version, each value is rounded only once, and no error builds up.

## Comparing

`===` asks whether two numbers are the same down to the last bit, and calculated fractions rarely are. Ask whether they're close enough instead, and choose the tolerance for the thing you're measuring:

```ts
const isClose = (a: number, b: number, tolerance: number) => Math.abs(a - b) <= tolerance;

console.log('0.1 + 0.2 and 0.3:', isClose(0.1 + 0.2, 0.3, 0.000001));
console.log('20.4 °C and 20.9 °C:', isClose(20.4, 20.9, 0.1));
```

```output
0.1 + 0.2 and 0.3: true
20.4 °C and 20.9 °C: false
```

Test libraries have this built in. In Vitest and Jest, it's `toBeCloseTo`.

## Money

Money has to be exact, so count it in the smallest unit. $10.00 becomes 1000 cents, and integers add up exactly.

Division can still leave something over. Three people can't share 1000 cents evenly, and if you round each share down, a cent disappears. The remainder tells you how many cents are left, and you give them out one at a time:

```ts
function split(cents: number, people: number): number[] {
  const share = Math.floor(cents / people);
  const leftOver = cents % people;
  return Array.from({ length: people }, (_, index) => share + (index < leftOver ? 1 : 0));
}

const shares = split(1000, 3);
console.log('Shares:', shares);
console.log(
  'Total:',
  shares.reduce((sum, share) => sum + share, 0),
);
```

```output
Shares: [ 334, 333, 333 ]
Total: 1000
```

In a database, use an integer or a `DECIMAL` column for money. In Java, use `BigDecimal`, or a `long` that counts cents.

## Large integers

A JavaScript number has the same 64-bit format even when it's an integer, so those have a limit too. Past `Number.MAX_SAFE_INTEGER`, some integers can't be stored anymore:

```ts
const limit = Number.MAX_SAFE_INTEGER;

console.log('Limit:', limit);
console.log('limit + 1 and limit + 2 are equal:', limit + 1 === limit + 2);
```

```output
Limit: 9007199254740991
limit + 1 and limit + 2 are equal: true
```

Two different ids can become equal that way, and a customer would see somebody else's order. That's why many APIs send long ids as strings.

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

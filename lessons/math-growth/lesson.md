> **Quadratic growth** means that twice the input takes about four times the work, as when everything is compared with everything else. **Exponential growth** means that each step multiplies the amount, for example by two.

In a small video call, each person can send their picture straight to everyone else. It works well for four people. With fifty, the laptops can't keep up. The number of connections shows why.

```ts
function countConnections(people: number): number {
  let connections = 0;
  for (let one = 0; one < people; one += 1) {
    for (let other = one + 1; other < people; other += 1) connections += 1;
  }
  return connections;
}
for (const people of [4, 10, 50]) {
  console.log(people, countConnections(people), (people * (people - 1)) / 2);
}
```

```output
4 6 6
10 45 45
50 1225 1225
```

The last column gets there without counting. Each of the `n` people connects to `n - 1` others, which makes `n * (n - 1)`, but that counts every connection twice, once from each end. So divide by 2.

## Adding up 1 + 2 + 3

Look at it one person at a time and you get a sum. The second person to join makes 1 connection, the third makes 2, the fourth makes 3. For ten people that's 1 + 2 + … + 9.

There's a quick way to add that up. Pair the smallest with the largest: 1 + 9, 2 + 8, 3 + 7 and 4 + 6 make 10 each, and 5 is left in the middle, so the total is 45. In general, 1 + 2 + … + n is `n * (n + 1) / 2`.

You'll see this sum whenever a loop does a bit more work each time round: comparing every pair, or adding to the front of an array, where everything already there has to move.

## What the square does

For large inputs, `n * (n + 1) / 2` is close to half of `n` squared.

```ts
for (const n of [10, 100, 1_000, 10_000]) {
  console.log(`${n}: ${(n * (n + 1)) / 2}`);
}
```

```output
10: 55
100: 5050
1000: 500500
10000: 50005000
```

Each time the input gets 10 times bigger, the total gets about 100 times bigger. Halving it doesn't change that. This is the trouble with a loop inside a loop: it's instant on the 100 rows in your test and takes 10,000 times as long on the 10,000 rows a customer has.

## Adding up doubles

A client that can't reach a server waits 1 second, then 2, then 4, doubling each time. How long has it waited in total?

```ts
let total = 0;
for (let wait = 1; wait <= 32; wait *= 2) {
  total += wait;
  console.log(`waited ${wait}, ${total} in total`);
}
```

```output
waited 1, 1 in total
waited 2, 3 in total
waited 4, 7 in total
waited 8, 15 in total
waited 16, 31 in total
waited 32, 63 in total
```

The total is always one less than the next wait. So when something doubles, the last step is about as big as all the earlier ones together. If you're looking for where the time went, look at the last step first.

## Growing by a percentage

Traffic that grows 10% a month doesn't take ten months to double, because each month's 10% is taken from a bigger number.

```ts
let requests = 1_000;
let months = 0;
while (requests < 2_000) {
  requests *= 1.1;
  months += 1;
}
console.log(months);
console.log(Math.log(2) / Math.log(1.1));
console.log(1.1 ** 12);
```

```output
8
7.272540897341713
3.138428376721003
```

It has doubled by month 8, and after a year it's more than three times what it was. The second line is a logarithm: how many times you have to multiply by 1.1 to reach 2.

There's a shortcut worth remembering: divide 72 by the percentage to get the time it takes to double. For 10% that's about 7 months.

**Try it:** your storage grows 5% a month and the disk is half full. Estimate how long you've got, then change the last example to check.

> **Quadratic growth** is growth with the square of the input: twice the input takes about four times the work, as when everything is compared with everything else. **Exponential growth** is growth by a constant factor: each step multiplies the amount, for example by two.

Both look harmless at first. A loop inside a loop is instant on the 100 rows in your test, and a wait that doubles starts at one second. You notice the difference when a customer has 10,000 rows, or when the client has been waiting for a quarter of an hour. If you can recognize the two in code and estimate the numbers, you find out before your users do.

## Every pair

In a small video call, each laptop can send its picture straight to all the others. That works well for four people. With fifty, every laptop has to send its picture 49 times, and few internet connections can keep up. The number of connections in the whole call shows how quickly it gets worse:

```ts
function countConnections(people: number): number {
  let connections = 0;
  for (let one = 0; one < people; one += 1) {
    for (let other = one + 1; other < people; other += 1) connections += 1;
  }
  return connections;
}

for (const people of [4, 10, 50]) {
  const calculated = (people * (people - 1)) / 2;
  console.log(`${people} people: ${countConnections(people)} counted, ${calculated} calculated`);
}
```

```output
4 people: 6 counted, 6 calculated
10 people: 45 counted, 45 calculated
50 people: 1225 counted, 1225 calculated
```

The formula gets there without a loop. Each of the `n` people is connected to `n - 1` others, which makes `n * (n - 1)`. That counts every connection twice, once from each end, so you divide by 2.

Larger calls avoid this with a server in the middle. Each laptop sends its picture there once, so fifty people need fifty connections.

## Adding 1 + 2 + 3 and so on

You can also count the connections while people join. The second person adds 1, the third adds 2 and the fourth adds 3, so ten people make 1 + 2 + … + 9.

To add that up quickly, pair the smallest number with the largest: 1 + 9, 2 + 8, 3 + 7 and 4 + 6 are 10 each, and the 5 in the middle is left over, which makes 45. In general, 1 + 2 + … + n is `n * (n + 1) / 2`.

You get this sum whenever a loop does a little more work in each iteration. One example is adding items to the front of an array one at a time, because everything that's already there has to move.

```ts
for (const n of [10, 100, 1_000, 10_000]) {
  console.log(`1 to ${n}: ${(n * (n + 1)) / 2}`);
}
```

```output
1 to 10: 55
1 to 100: 5050
1 to 1000: 500500
1 to 10000: 50005000
```

Each time `n` gets 10 times larger, the sum gets about 100 times larger. For large numbers it's close to half of `n` squared, and the half doesn't change how it grows. That's why both this sum and a loop inside a loop are called O(n²), and why the step from 100 rows to 10,000 takes 10,000 times as long.

## Adding up doubles

A client that can't reach a server waits for a second and tries again. After that it waits 2 seconds, then 4, and so on, which is called **exponential backoff**. It gives the server time to recover. This is how long the client has waited in total:

```ts
let total = 0;
for (let wait = 1; wait <= 32; wait *= 2) {
  total += wait;
  console.log(`Wait ${wait} s, ${total} s in total`);
}
```

```output
Wait 1 s, 1 s in total
Wait 2 s, 3 s in total
Wait 4 s, 7 s in total
Wait 8 s, 15 s in total
Wait 16 s, 31 s in total
Wait 32 s, 63 s in total
```

The total is always one less than the next wait. When something doubles, the last step is therefore as large as all the earlier ones together, plus one. The eleventh wait would be 1,024 seconds, or 17 minutes, so clients also need a maximum wait.

People call many things exponential when they mean that something grows fast. For an input of 50, a quadratic algorithm takes about 2,500 steps, and one that doubles with each item takes a number of steps with 16 digits. At a billion steps a second, the first is done at once and the second takes 13 days. With 60 items, the second takes more than 36 years.

## Growing by a percentage

Traffic that grows by 10% a month doesn't take ten months to double, because each month's 10% is calculated from a larger number. That makes it exponential growth too, with 1.1 as the factor:

```ts
let requests = 1_000;
let months = 0;
while (requests < 2_000) {
  requests *= 1.1;
  months += 1;
}

console.log('Doubled by month:', months);
console.log('Exact number of months:', (Math.log(2) / Math.log(1.1)).toFixed(2));
console.log('Growth in a year:', `${(1.1 ** 12).toFixed(2)} times`);
```

```output
Doubled by month: 8
Exact number of months: 7.27
Growth in a year: 3.14 times
```

The second line is a [logarithm](/lessons/math-logarithms): how many times you have to multiply by 1.1 to get to 2.

For an estimate in your head, divide 72 by the percentage. At 10% a month, traffic doubles in about 7 months.

**Try it:** your storage grows by 5% a month, and the disk is half full. Estimate how long you have, and then change the last example to check.

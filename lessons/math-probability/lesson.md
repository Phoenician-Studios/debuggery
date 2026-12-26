> **Probability** is a number from 0 to 1 that says how likely something is: 0 means that it never happens, and 1 means that it always does.

When a colleague calls something a one-in-a-million bug, it sounds safe to ignore. In a service that handles five million requests a day, it happens about five times a day. Intuition is a poor guide to small chances, to systems with many parts, and to alarms for rare events. In all three cases the calculation is short, and the result often changes what you'd do.

## At least once

How likely is it that such a bug shows up at all today? It's easier to calculate how likely it is that it doesn't, and to take that from 1. Each request goes well with a probability of 0.999999. For all of them to go well, you multiply that by itself once for every request:

```ts
function atLeastOnce(chance: number, tries: number): number {
  return 1 - (1 - chance) ** tries;
}

for (const requests of [100_000, 1_000_000, 5_000_000]) {
  const chance = atLeastOnce(1 / 1_000_000, requests);
  console.log(`${requests.toLocaleString('en-US')} requests: ${(chance * 100).toFixed(1)}%`);
}
```

```output
100,000 requests: 9.5%
1,000,000 requests: 63.2%
5,000,000 requests: 99.3%
```

At five million requests, you'll almost certainly see it today. The second line surprises many people: a million attempts at one in a million make 63%, because "one in a million" is an average. In some batches of a million it doesn't happen, and in others it happens twice.

## Many parts that rarely fail

A page needs responses from 20 services before it can show anything. Each service is slow only 1% of the time, so the page is fast only if all of them are:

```ts
for (const services of [5, 20, 100]) {
  const slow = 1 - 0.99 ** services;
  console.log(`${services} services: ${(slow * 100).toFixed(1)}% of the pages are slow`);
}
```

```output
5 services: 4.9% of the pages are slow
20 services: 18.2% of the pages are slow
100 services: 63.4% of the pages are slow
```

With 20 services, almost one page in five is slow, although each team can truthfully say that 99% of its responses are fast. This is why companies with many services care so much about the [p99](/lessons/math-percentiles).

## When everything has to work, and when one is enough

When every part has to work, multiply the probabilities that each one works. When one of several is enough, multiply the probabilities that each one fails, and take the result from 1:

```ts
const percent = (value: number) => `${(value * 100).toFixed(2)}%`;

const allFive = 0.999 ** 5;
const eitherOfTwo = 1 - 0.01 ** 2;

console.log('Five services, all needed, each up 99.9% of the time:', percent(allFive));
console.log('Two servers, one is enough, each up 99% of the time:', percent(eitherOfTwo));
```

```output
Five services, all needed, each up 99.9% of the time: 99.50%
Two servers, one is enough, each up 99% of the time: 99.99%
```

The five services together are down for almost 44 hours a year, although each of them is down for less than 9. The two servers are less reliable than any of those services, and together they beat them all, with less than an hour a year.

Multiplying only works if the failures are **independent**, which means that one doesn't make the other more likely. Two servers in the same data center lose power together, and a bad release breaks both. The second server then adds much less than the calculation promises, so put it in another data center and release to one of them first.

## Why most alarms can be false

A fraud check catches 99% of the bad payments, and wrongly flags only 1% of the good ones. One payment in 1,000 is bad. When the check flags a payment, how likely is it that the payment is bad?

Many people say 99%. It's easier to answer with 100,000 payments than with percentages:

```ts
const payments = 100_000;
const bad = payments / 1_000;
const good = payments - bad;

const caught = bad * 0.99;
const falseAlarms = good * 0.01;

console.log('Bad payments flagged:', caught);
console.log('Good payments flagged:', falseAlarms);
console.log(
  `Flagged payments that are bad: ${((caught / (caught + falseAlarms)) * 100).toFixed(0)}%`,
);
```

```output
Bad payments flagged: 99
Good payments flagged: 999
Flagged payments that are bad: 9%
```

Good payments are so common that 1% of them is ten times as many as all the bad ones. Forgetting how rare the thing is that you're looking for is called the **base rate fallacy**, and it applies to monitoring alerts and spam filters as well. So don't block a payment because of one flag. Ask the customer to confirm it, or send only the flagged payments through a second check that looks at something else.

**Try it:** change the last example so that one payment in 20 is bad. What does that do to the result?

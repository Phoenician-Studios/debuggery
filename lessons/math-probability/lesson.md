> **Probability** is how likely something is, as a number from 0 (it never happens) to 1 (it always does).

"It's a one-in-a-million bug" sounds like something you can ignore. Your service handles five million requests a day.

To get the chance that it happens at least once, work out the chance that it never happens, and take that from 1. Each request goes well with a chance of 0.999999. For all of them to go well, multiply that by itself once for every request.

```ts
function atLeastOnce(chance: number, tries: number): number {
  return 1 - (1 - chance) ** tries;
}
const percent = (value: number) => `${(value * 100).toFixed(1)}%`;
console.log(percent(atLeastOnce(1 / 1_000_000, 100_000)));
console.log(percent(atLeastOnce(1 / 1_000_000, 1_000_000)));
console.log(percent(atLeastOnce(1 / 1_000_000, 5_000_000)));
```

```output
9.5%
63.2%
99.3%
```

At five million requests it's almost certain to happen today, and about five times. Notice the middle line too: a million tries at one in a million gives you 63%. Some days it doesn't come up at all, and other days it comes up twice.

## One slow part slows the page

A page needs answers from 20 services before it can show anything. Each one is slow only 1% of the time.

```ts
const slowPage = (services: number) => 1 - 0.99 ** services;
for (const services of [1, 5, 20, 100]) {
  console.log(`${services} services: ${(slowPage(services) * 100).toFixed(1)}% of pages are slow`);
}
```

```output
1 services: 1.0% of pages are slow
5 services: 4.9% of pages are slow
20 services: 18.2% of pages are slow
100 services: 63.4% of pages are slow
```

With 20 services, nearly one page in five is slow, even though every team can truthfully say that 99% of its answers are fast. That's why people who run big systems care so much about the p99.

## Chains and spares

When everything has to work, multiply the chances that each part works. When any one of several is enough, multiply the chances that each one fails.

```ts
const chain = 0.999 ** 5;
const spares = 1 - 0.01 ** 2;
console.log(`five parts that all have to work: ${(chain * 100).toFixed(2)}%`);
console.log(`two servers, and one is enough: ${(spares * 100).toFixed(2)}%`);
```

```output
five parts that all have to work: 99.50%
two servers, and one is enough: 99.99%
```

Five parts that each work 99.9% of the time give you 99.5% together. Two servers that each work only 99% of the time give you 99.99%.

The second result depends on something that's easy to miss. Multiplying only works when the failures have nothing to do with each other. If both servers sit in the same data center, or get the same bad deploy, they go down together, and the second one adds very little.

## Why most alarms can be false

A fraud check catches 99% of bad payments and wrongly flags only 1% of good ones. One payment in 1,000 is bad. When the check flags a payment, how likely is it to be bad?

```ts
const payments = 100_000;
const bad = payments / 1_000;
const good = payments - bad;
const caught = bad * 0.99;
const falseAlarms = good * 0.01;
console.log(caught, falseAlarms);
console.log(`${((caught / (caught + falseAlarms)) * 100).toFixed(0)}% of the flagged ones are bad`);
```

```output
99 999
9% of the flagged ones are bad
```

Good payments are so common that 1% of them is about ten times as many as all the bad ones. The same thing happens with alerts, spam filters and flaky tests: when the thing you're looking for is rare, even an accurate check mostly finds something else. Working with counts out of 100,000, as this example does, makes it easier to see than working with percentages.

**Try it:** change the last example so that one payment in 20 is bad. What does that do to the answer?

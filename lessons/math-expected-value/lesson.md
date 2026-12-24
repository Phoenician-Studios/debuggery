> An **expected value** is what you get on average if something happens many times. To work it out, multiply each outcome by its probability and add up the results.

Reading from the cache takes 2 ms. When the value isn't there, going to the database takes 100 ms. Somebody wants to spend a week raising the hit rate from 90% to 95%. Is it worth it?

Work out the expected value of one read, before and after.

```ts
const averageTime = (hitRate: number) => hitRate * 2 + (1 - hitRate) * 100;
for (const hitRate of [0.8, 0.9, 0.95, 0.99]) {
  console.log(`${hitRate * 100}% hits: ${averageTime(hitRate).toFixed(1)} ms`);
}
```

```output
80% hits: 21.6 ms
90% hits: 11.8 ms
95% hits: 6.9 ms
99% hits: 3.0 ms
```

Going from 90% to 95% takes the average from 11.8 ms to 6.9 ms, because it halves the misses, and the misses are nearly all of the time. It helps to look at a hit rate from that side: 95% to 99% sounds like a small step, but it leaves a fifth of the misses.

## How many tries it takes

A step fails now and then, so you repeat it until it works. If it works with chance `p`, you need `1 / p` tries on average.

```ts
for (const chance of [0.8, 0.5, 0.1]) {
  console.log(`works ${chance * 100}% of the time: ${(1 / chance).toFixed(2)} tries on average`);
}
const threeFailures = 0.2 ** 3;
console.log(`fails three times in a row: ${(threeFailures * 100).toFixed(1)}%`);
```

```output
works 80% of the time: 1.25 tries on average
works 50% of the time: 2.00 tries on average
works 10% of the time: 10.00 tries on average
fails three times in a row: 0.8%
```

If a call works 80% of the time, retrying adds only a quarter more calls, and three tries bring the failures from 20% down to 0.8%. But look at the 10% line. When a service is struggling, everyone retries, and it can get ten times its normal traffic at the worst moment. That's why retries need a limit. It also assumes that each try has a fresh chance, and a service that's down will fail the second try too.

## When you can't find the formula

You can also have the computer try it many times and take the average. This is a simulation. The one below repeats a step that works 80% of the time, and uses a tiny random number generator with a fixed start, so it prints the same thing on every run.

```ts
let seed = 42;
function random(): number {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function triesUntilItWorks(chance: number): number {
  let tries = 1;
  while (random() >= chance) tries += 1;
  return tries;
}
for (const rounds of [10, 1_000, 100_000]) {
  let total = 0;
  for (let round = 0; round < rounds; round += 1) total += triesUntilItWorks(0.8);
  console.log(`${rounds} rounds: ${(total / rounds).toFixed(3)} tries on average`);
}
```

```output
10 rounds: 1.100 tries on average
1000 rounds: 1.228 tries on average
100000 rounds: 1.247 tries on average
```

The more rounds you play, the closer it gets to the 1.25 from the formula. Simulating is a good way to check a formula you aren't sure of, and it still works when the problem is too messy for one.

## Making a decision

Preparing a rollback plan takes 20 minutes for every release. Without one, one release in ten goes wrong and costs 5 hours.

```ts
const withPlan = 20;
const withoutPlan = 0.1 * 5 * 60;
console.log(withPlan, withoutPlan);
```

```output
20 30
```

The plan wins, 20 minutes against 30. The numbers don't have to be exact to be useful. Writing them down shows which one the decision depends on, and here that's how often a release goes wrong. At one in twenty, the plan would no longer pay for itself.

An average also hides the bad days, just as it did with response times. If the worst case is losing all your data, a low expected cost isn't enough of a reason to accept it.

**Try it:** a failed release costs 5 hours without a plan, and 1 hour with one. Work out both sides again.

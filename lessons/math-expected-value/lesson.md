> An **expected value** is the average result you'd get if you could repeat something many times. To calculate it, multiply each possible result by its probability and add them up.

Many decisions at work are about something that only happens sometimes: a cache that has the answer most of the time, a call that fails now and then, a release that goes wrong once in a while. The expected value turns "usually" and "sometimes" into one number, so you can compare two options. Without it, people argue from the last bad day they remember.

## Is a better cache worth it?

A shop reads its product data from a cache, which takes 2 ms. When a product isn't in the cache, the read has to go to the database and takes 100 ms. Somebody wants to spend a week on raising the hit rate from 90% to 95%. This is what an average read costs at each hit rate:

```ts
const averageTime = (hitRate: number) => hitRate * 2 + (1 - hitRate) * 100;

for (const hitRate of [0.8, 0.9, 0.95, 0.99]) {
  console.log(`Hit rate ${hitRate * 100}%: ${averageTime(hitRate).toFixed(1)} ms`);
}
```

```output
Hit rate 80%: 21.6 ms
Hit rate 90%: 11.8 ms
Hit rate 95%: 6.9 ms
Hit rate 99%: 3.0 ms
```

The step from 90% to 95% takes the average from 11.8 ms to 6.9 ms. It halves the misses, and the misses account for nearly all of the time. So look at a hit rate from the other side: 95% to 99% sounds like a small improvement, and it removes four out of five misses.

## How many attempts it takes

The shop also calls a delivery company for its prices, and that call fails now and then. If a call works with probability `p` and you repeat it until it does, you need `1 / p` attempts on average:

```ts
for (const chance of [0.8, 0.5, 0.1]) {
  const attempts = (1 / chance).toFixed(2);
  console.log(`Works ${chance * 100}% of the time: ${attempts} attempts on average`);
}

const allThreeFail = 0.2 ** 3;
console.log(`At 80%, three attempts in a row fail: ${(allThreeFail * 100).toFixed(1)}%`);
```

```output
Works 80% of the time: 1.25 attempts on average
Works 50% of the time: 2.00 attempts on average
Works 10% of the time: 10.00 attempts on average
At 80%, three attempts in a row fail: 0.8%
```

At 80%, repeating a failed call adds only a quarter more calls, and three attempts reduce the failures from 20% to 0.8%.

The third line shows the danger. When the other service is struggling and only one call in ten works, clients that repeat until it does send ten times the normal traffic, at the worst possible moment. A limit of three attempts caps that at three times. The calculation also assumes that every attempt has a new chance. A service that's down fails the second one too, which is why you [wait before you try again](/#/lessons/system-retries).

## When you don't know the formula

You can also let the computer try something many times and take the average, which is called a **Monte Carlo simulation**. This one repeats a call that works 80% of the time. Its random numbers come from a small generator that always starts at the same number, so that you get the same result on every run:

```ts
let seed = 42;
function random(): number {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

function attemptsUntilItWorks(chance: number): number {
  let attempts = 1;
  while (random() >= chance) attempts += 1;
  return attempts;
}

for (const rounds of [10, 1_000, 100_000]) {
  let total = 0;
  for (let round = 0; round < rounds; round += 1) total += attemptsUntilItWorks(0.8);
  console.log(`${rounds} rounds: ${(total / rounds).toFixed(3)} attempts on average`);
}
```

```output
10 rounds: 1.100 attempts on average
1000 rounds: 1.228 attempts on average
100000 rounds: 1.247 attempts on average
```

With more rounds, the average gets closer to the 1.25 from the formula. Use a simulation to check a formula that you aren't sure of, or when a problem has too many parts for one.

## Making a decision

Your team wants to know whether to prepare a rollback plan for every release. A plan takes 20 minutes to prepare. One release in ten goes wrong. Repairing it takes 5 hours without a plan, and 30 minutes with one:

```ts
const failureRate = 1 / 10;
const minutesWithPlan = 20 + failureRate * 30;
const minutesWithoutPlan = failureRate * 5 * 60;

console.log('Average cost of a release with a plan:', minutesWithPlan, 'minutes');
console.log('Average cost of a release without one:', minutesWithoutPlan, 'minutes');
```

```output
Average cost of a release with a plan: 23 minutes
Average cost of a release without one: 30 minutes
```

The plan is worth it. The numbers don't have to be exact to be useful, because writing them down shows which one the decision depends on. Here that's the failure rate: if only one release in twenty went wrong, a plan would cost more time than it saves.

An average leaves out how bad the worst case is, just as it does with [response times](/#/lessons/math-percentiles). If a failed release could lose your customers' data, a low expected cost is no reason to accept that.

**Try it:** suppose that rolling back takes an hour instead of 30 minutes. Is the plan still worth it, and at which failure rate does it stop being worth it?

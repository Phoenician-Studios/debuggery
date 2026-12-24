> An **A/B test** shows two versions of something to two random groups and compares the results. A difference is **statistically significant** when luck alone would rarely produce one that large.

You try a new sign-up button. A thousand people see the old one and 100 of them click. Another thousand see the new one and 115 click. That's 15% more clicks. Do you ship it?

## The same button twice

First find out how much two groups differ when there's nothing to find. Here both groups get the same button, and everyone clicks with a chance of 10%.

```ts
let seed = 11;
function random(): number {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function clicks(people: number, chance: number): number {
  let total = 0;
  for (let person = 0; person < people; person += 1) if (random() < chance) total += 1;
  return total;
}
for (let test = 1; test <= 6; test += 1) {
  console.log(`test ${test}: ${clicks(1000, 0.1)} and ${clicks(1000, 0.1)}`);
}
```

```output
test 1: 94 and 91
test 2: 104 and 107
test 3: 93 and 92
test 4: 88 and 101
test 5: 104 and 102
test 6: 101 and 113
```

It's the same button, and two of these six tests still end 12 or more clicks apart. Over many tests, about one in four shows a gap of at least 15, so your result could easily be luck.

## The margin of error

There's a formula for how far a result like this tends to stray, called the standard error. It depends on the share who click and on how many people you asked. About 95% of the time, the result lands within two standard errors of the truth.

```ts
const standardError = (share: number, people: number) => Math.sqrt((share * (1 - share)) / people);
for (const people of [100, 1_000, 10_000, 100_000]) {
  const margin = 2 * standardError(0.1, people) * 100;
  console.log(`${people} people: 10% give or take ${margin.toFixed(1)}`);
}
```

```output
100 people: 10% give or take 6.0
1000 people: 10% give or take 1.9
10000 people: 10% give or take 0.6
100000 people: 10% give or take 0.2
```

With a thousand people, a true 10% can show up as anything from about 8% to 12%. The square root makes precision expensive: you need 100 times as many people to make the margin 10 times smaller.

## Comparing two groups

Both groups stray, so combine their errors, and see how many standard errors apart the results are. Below 2, treat it as luck.

```ts
const errorSquared = (share: number, people: number) => (share * (1 - share)) / people;
function errorsApart(oldShare: number, newShare: number, people: number): number {
  const error = Math.sqrt(errorSquared(oldShare, people) + errorSquared(newShare, people));
  return (newShare - oldShare) / error;
}
console.log(errorsApart(0.1, 0.115, 1_000).toFixed(1));
console.log(errorsApart(0.1, 0.115, 10_000).toFixed(1));
```

```output
1.1
3.4
```

With 1,000 people in each group, the new button isn't proven. The same shares with 10,000 people in each would be very hard to explain by luck. So decide how small a difference you care about, work out how many people that takes, and only then start the test.

"Not proven" doesn't mean the buttons are equally good. It means this test was too small to tell.

## Looking too often

A limit of two standard errors is wrong about one time in 20 when there's no real difference. That's acceptable once. Now suppose you test 20 changes that do nothing.

```ts
const falseWinner = (tests: number) => 1 - 0.95 ** tests;
for (const tests of [1, 5, 20]) {
  console.log(`${tests} tests: ${(falseWinner(tests) * 100).toFixed(0)}% chance of a false winner`);
}
```

```output
1 tests: 5% chance of a false winner
5 tests: 23% chance of a false winner
20 tests: 64% chance of a false winner
```

Checking one test every morning and stopping as soon as it looks good has the same problem, since every look is another chance to be fooled. Pick the end date before you start.

The group also has to resemble the people you care about. If the test ran only over a holiday weekend, more visitors make you surer about holiday weekends.

**Try it:** suppose the new button had 130 clicks out of 1,000. Is that enough?

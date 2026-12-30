> An **A/B test** is an experiment that shows two versions of something to two random groups of people and compares the results. A difference is **statistically significant** when luck alone would rarely produce one that large.

Teams use A/B tests to decide which version of a page to keep. The difficult part is that two groups never behave exactly the same, even when they see the same page. If you don't know how much difference luck can make, you'll ship changes that do nothing, and drop some that would have helped.

## What luck looks like

You try a new sign-up button. Of 1,000 people who see the old one, 100 click. Of another 1,000 who see the new one, 115 click. That's 15% more clicks. Do you ship it?

First find out how far apart two groups are when there's nothing to find. In this simulation, both groups see the same button, and everybody clicks with a probability of 10%:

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

for (let test = 1; test <= 4; test += 1) {
  console.log(`Test ${test}: ${clicks(1_000, 0.1)} and ${clicks(1_000, 0.1)} clicks`);
}

const tests = 2_000;
let largeGaps = 0;
for (let test = 0; test < tests; test += 1) {
  if (Math.abs(clicks(1_000, 0.1) - clicks(1_000, 0.1)) >= 15) largeGaps += 1;
}
console.log(`Tests with a gap of 15 or more: ${((largeGaps / tests) * 100).toFixed(0)}%`);
```

```output
Test 1: 94 and 91 clicks
Test 2: 104 and 107 clicks
Test 3: 93 and 92 clicks
Test 4: 88 and 101 clicks
Tests with a gap of 15 or more: 26%
```

It's the same button every time, and about a quarter of the tests end with a gap at least as large as yours. That share is called the **p-value**: how often luck alone would produce a difference at least as large as the one you saw. By convention, a result counts as significant when it's below 5%. A p-value doesn't tell you how likely it is that the new button is better, although people often read it that way.

## The margin of error

You don't need a simulation for every test, because there's a formula for how far a result typically is from the truth. It's called the **standard error**, and it depends on the share of people who click and on how many people you asked. About 95% of the time, the result is within two standard errors of the truth:

```ts
const standardError = (share: number, people: number) => Math.sqrt((share * (1 - share)) / people);

for (const people of [100, 1_000, 10_000, 100_000]) {
  const margin = 2 * standardError(0.1, people) * 100;
  console.log(`${people.toLocaleString('en-US')} people: 10% ± ${margin.toFixed(1)}`);
}
```

```output
100 people: 10% ± 6.0
1,000 people: 10% ± 1.9
10,000 people: 10% ± 0.6
100,000 people: 10% ± 0.2
```

With 1,000 people, a button that 10% click can show any result from about 8% to 12%. Because of the square root, you need 100 times as many people to make the margin 10 times smaller.

## Comparing two groups

Both groups have an error of their own, so you combine the two, and then see how many of these combined errors lie between the results. Fewer than two means that luck is still a good explanation:

```ts
const errorSquared = (share: number, people: number) => (share * (1 - share)) / people;

function errorsApart(oldShare: number, newShare: number, people: number): number {
  const error = Math.sqrt(errorSquared(oldShare, people) + errorSquared(newShare, people));
  return (newShare - oldShare) / error;
}

console.log('1,000 in each group:', errorsApart(0.1, 0.115, 1_000).toFixed(1), 'errors apart');
console.log('10,000 in each group:', errorsApart(0.1, 0.115, 10_000).toFixed(1), 'errors apart');
```

```output
1,000 in each group: 1.1 errors apart
10,000 in each group: 3.4 errors apart
```

So you can't ship the button because of this test. That doesn't mean the two buttons are equally good. It means that the test was too small to tell. With 10,000 people in each group, the same shares would be hard to explain by luck.

Calculate the size before you start. Decide how small a difference would still be worth having. A common rule of thumb then multiplies 16 by the share that clicks and by the share that doesn't, and divides by the square of that difference:

```ts
const peopleNeeded = (share: number, difference: number) =>
  Math.round((16 * share * (1 - share)) / difference ** 2);

console.log('To find 1.5 points more:', peopleNeeded(0.1, 0.015).toLocaleString('en-US'));
console.log('To find 3 points more:', peopleNeeded(0.1, 0.03).toLocaleString('en-US'));
```

```output
To find 1.5 points more: 6,400
To find 3 points more: 1,600
```

That's the number of people in each group. If the difference is real, a test of that size finds it about four times out of five.

## Looking too often

With a limit of 5%, one test in 20 is significant although there's no real difference. That's acceptable for a single test. When you run many, it adds up:

```ts
const falseAlarm = (changes: number) => 1 - 0.95 ** changes;

for (const changes of [1, 5, 20]) {
  const chance = `${(falseAlarm(changes) * 100).toFixed(0)}%`;
  console.log(`Changes that do nothing: ${changes}, chance of a significant result: ${chance}`);
}
```

```output
Changes that do nothing: 1, chance of a significant result: 5%
Changes that do nothing: 5, chance of a significant result: 23%
Changes that do nothing: 20, chance of a significant result: 64%
```

Looking at one test every morning and stopping as soon as it's significant has the same problem, because every look is another chance for luck. Choose the end date in advance and decide then, or use a method that's made for looking early, which many testing tools offer as **sequential testing**.

More people don't help if they're the wrong ones. A test that only runs over a holiday weekend tells you about visitors on a holiday weekend, however large it is. Run it for whole weeks, so that every kind of day is in it.

**Try it:** suppose that 130 of the 1,000 people had clicked the new button. Is that enough?

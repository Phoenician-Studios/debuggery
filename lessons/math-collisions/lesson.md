> A **collision** is when two items get the same id, code or hash. The **birthday problem** is that this happens much sooner than people expect, because every pair of items is another chance for one.

You're building short links, and each gets a random code of 6 letters and digits. There are more than two billion codes, so two links getting the same one sounds like a problem for much later. It's likely to happen before you reach 60,000 links.

## Birthdays

The well-known version is about birthdays. How many people do you need in a room before two of them probably share one?

Let them come in one at a time. The second person has to miss 1 birthday, the third has to miss 2, and so on. Multiply those chances to find how likely it is that everyone is different.

```ts
function chanceOfMatch(people: number, days: number): number {
  let allDifferent = 1;
  for (let taken = 1; taken < people; taken += 1) allDifferent *= (days - taken) / days;
  return 1 - allDifferent;
}
for (const people of [10, 23, 50]) {
  console.log(`${people} people: ${(chanceOfMatch(people, 365) * 100).toFixed(0)}%`);
}
```

```output
10 people: 12%
23 people: 51%
50 people: 97%
```

Twenty-three people are enough, because what counts is the number of pairs. Any two people can match, and 23 people make 253 pairs.

## Short links

The same function works for codes.

```ts
function chanceOfMatch(items: number, options: number): number {
  let allDifferent = 1;
  for (let taken = 1; taken < items; taken += 1) allDifferent *= (options - taken) / options;
  return 1 - allDifferent;
}
for (const links of [1_000, 10_000, 55_000, 100_000]) {
  console.log(`${links} links: ${(chanceOfMatch(links, 36 ** 6) * 100).toFixed(1)}%`);
}
```

```output
1000 links: 0.0%
10000 links: 2.3%
55000 links: 50.1%
100000 links: 89.9%
```

At 55,000 links it's a coin toss whether two already share a code, and you've used only a tiny part of the two billion.

## How long an id has to be

You reach a 50% chance of a match at about 1.18 times the square root of the number of options. Taking a square root halves the number of bits, so an id behaves as if it were half as long as it is.

```ts
const evenOdds = (bits: number) => Math.sqrt(2 * Math.LN2 * 2 ** bits);
for (const bits of [32, 64, 122]) {
  console.log(`${bits} bits: about ${evenOdds(bits).toExponential(1)} ids`);
}
```

```output
32 bits: about 7.7e+4 ids
64 bits: about 5.1e+9 ids
122 bits: about 2.7e+18 ids
```

A random 32-bit id runs into trouble at 77,000. A random UUID has 122 random bits, and you'd need more than two quintillion of them, so in practice nobody checks.

This also explains why hash functions for security are so long. Someone who wants any two files with the same hash can look for a matching pair, so a 256-bit hash gives them only 128 bits of trouble.

## Living with collisions

If the ids are long enough, you can ignore collisions. If they're short, plan for them: put a unique constraint on the column, and pick a new code when saving fails. Looking first and saving afterwards isn't enough, because another request can take the code in between.

A hash map can't avoid them at all. It squeezes every key into a small number of buckets, often with a remainder, so it always has to deal with two keys in one bucket.

```ts
let noneShared = 1;
for (let taken = 1; taken < 20; taken += 1) noneShared *= (64 - taken) / 64;
console.log(`20 keys in 64 buckets: ${((1 - noneShared) * 100).toFixed(0)}% chance that two share`);
```

```output
20 keys in 64 buckets: 96% chance that two share
```

**Try it:** make the short codes 8 characters long. Roughly how many links can you have now before it's a coin toss? The square root rule is quicker than running the loop.

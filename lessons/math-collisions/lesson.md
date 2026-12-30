> A **collision** is the situation in which two different items get the same id, code or hash. The **birthday problem** shows that this becomes likely long before you run out of values, because every pair of items is another chance for it.

A service for short links gives each link a random code of 6 letters and digits. There are more than two billion codes, so a collision sounds like a problem for much later. It's likely to happen before you reach 60,000 links. If the code doesn't expect it, the second link replaces the first, and the visitors of one customer end up on the page of another.

## Birthdays

The problem got its name from a question about a party: how many people need to be there before two of them probably have the same birthday?

Let them come in one at a time. The second person has to miss 1 birthday, the third has to miss 2, and so on. Multiply those probabilities to find out how likely it is that all the birthdays are different, and take that from 1:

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

Twenty-three people are enough. Many people guess far higher, because they think about somebody sharing their own birthday. Here any two people can match, and 23 people make 253 pairs.

## Short links

A link code is like a birthday in a year with two billion days, so the same function works:

```ts
function chanceOfMatch(links: number, codes: number): number {
  let allDifferent = 1;
  for (let taken = 1; taken < links; taken += 1) allDifferent *= (codes - taken) / codes;
  return 1 - allDifferent;
}

for (const links of [1_000, 10_000, 55_000, 100_000]) {
  const chance = chanceOfMatch(links, 36 ** 6);
  console.log(`${links.toLocaleString('en-US')} links: ${(chance * 100).toFixed(1)}%`);
}
```

```output
1,000 links: 0.0%
10,000 links: 2.3%
55,000 links: 50.1%
100,000 links: 89.9%
```

At 55,000 links, it's as likely as not that two of them have the same code, and you've used only a tiny part of the two billion.

## How long an id has to be

You reach that 50% at about 1.18 times the square root of the number of possible values. The square root of `2 ** 64` is `2 ** 32`, so an id behaves as if it had half as many bits as it does:

```ts
const evenOdds = (bits: number) => Math.sqrt(2 * Math.LN2 * 2 ** bits);

for (const bits of [32, 64, 122]) {
  const ids = Number(evenOdds(bits).toPrecision(2));
  console.log(`${bits} random bits: 50% at about ${ids.toLocaleString('en-US')} ids`);
}
```

```output
32 random bits: 50% at about 77,000 ids
64 random bits: 50% at about 5,100,000,000 ids
122 random bits: 50% at about 2,700,000,000,000,000,000 ids
```

Random ids of 32 bits get into trouble at 77,000. A random UUID (version 4) has 122 random bits. You'd need more than two quintillion of them for even odds, so in practice nobody checks for collisions.

The same square root explains why cryptographic hashes are so long. An attacker who wants any two files with the same hash only needs a matching pair. For a hash of 256 bits, that takes about `2 ** 128` attempts instead of `2 ** 256`, which is still far out of reach.

## Planning for collisions

If your ids are long enough, you can ignore collisions. If they have to be short, let the database decide: put a unique constraint on the column, and when it refuses a code, generate another one and try again. It isn't enough to check first whether the code is free, because another request can take it between your check and your save.

A hash map can't avoid collisions, because it puts any number of possible keys into a small number of buckets. Even with many more buckets than keys, it has to expect two keys in the same one:

```ts
let allDifferent = 1;
for (let taken = 1; taken < 20; taken += 1) allDifferent *= (64 - taken) / 64;

const chance = `${((1 - allDifferent) * 100).toFixed(0)}%`;
console.log('20 keys in 64 buckets, chance that two share one:', chance);
```

```output
20 keys in 64 buckets, chance that two share one: 96%
```

That's why every hash map keeps the keys next to the values, and compares them when it finds something in a bucket.

**Try it:** make the codes for short links 8 characters long. Roughly how many links can you have before the odds are even? The square root rule is quicker than running the loop.

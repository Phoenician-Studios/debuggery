> A **logarithm** is the power you have to raise a base to in order to get a number: log₂ 8 is 3, because 2³ is 8. With base 2, it's also how many times you can halve that number before you get to 1.

The last release worked, this one doesn't, and there are 1,000 commits in between. Testing them one by one would take all week. `git bisect` checks the middle one, throws away the half that can't contain the culprit, and does it again. How many builds is that?

```ts
function halvings(count: number): number {
  let steps = 0;
  for (let left = count; left > 1; left = Math.ceil(left / 2)) steps += 1;
  return steps;
}
console.log(halvings(1_000));
console.log(halvings(1_000_000));
console.log(halvings(1_000_000_000));
```

```output
10
20
30
```

Ten builds for a thousand commits. A million would take only ten more.

## The name for it

The number of times you can halve something until one is left is its logarithm in base 2, written log₂. It undoes a power: `2 ** 10` is 1024, so log₂ of 1024 is 10.

```ts
console.log(2 ** 10, Math.log2(1024));
console.log(Math.log2(1_000).toFixed(2));
console.log(Math.ceil(Math.log2(1_000)));
```

```output
1024 10
9.97
10
```

For 1,000 it's a little under 10, because 1,000 is a little under 1,024. You can't do part of a build, so round up.

## Doubling the input adds one step

Each check gets rid of half the commits, so having twice as many costs only one extra check.

```ts
for (const commits of [1_000, 2_000, 4_000, 8_000]) {
  console.log(`${commits} commits: ${Math.ceil(Math.log2(commits))} builds`);
}
```

```output
1000 commits: 10 builds
2000 commits: 11 builds
4000 commits: 12 builds
8000 commits: 13 builds
```

This is why anything that can throw away half of what's left at each step stays fast on huge inputs. When you read that something takes O(log n) time, this is the log it means.

## Other bases

Nothing says you have to split in two. A database index splits the rows into hundreds of parts at each step, so ask how many times you can divide by a few hundred. `Math.log` has no base option, but dividing two logarithms gives you any base you like.

```ts
const logBase = (base: number, value: number) => Math.log(value) / Math.log(base);
for (const rows of [100_000, 10_000_000, 1_000_000_000]) {
  console.log(`${rows} rows: ${Math.ceil(logBase(300, rows))} steps`);
}
```

```output
100000 rows: 3 steps
10000000 rows: 3 steps
1000000000 rows: 4 steps
```

Four steps find one row in a billion. Real databases vary in how many parts they split into, but the number of steps stays about this small.

Base 10 is the one you already use by eye: it's roughly the number of digits. Going from 1,000 to 1,000,000 adds three digits, and a chart with a logarithmic scale puts them three equal steps apart.

**Try it:** a build takes 6 minutes. How long does a bisect over 500 commits take, and how much longer would 1,000 take?

> A **logarithm** is the power you have to raise a base to in order to get a number: log₂ 8 is 3, because 2³ is 8. With base 2, it also tells you how many times you can halve the number before you get to 1.

Logarithms appear wherever each step rules out a fixed share of what's left, as in a binary search, a search tree or a database index. The `log n` in O(log n) is one of them, and it's the reason that these stay fast when the data grows. Most engineers know that O(log n) is good. Being able to say that it means 20 steps for a million items is more useful, because you can compare that with the time you have.

## Counting halvings

The last release of an app worked, this one doesn't, and there are 1,000 commits between them. `git bisect` picks the commit in the middle, and you build that version and test it. Whatever the answer is, half of the commits can't be the cause anymore, so Git picks the middle of the other half. This function counts how many builds that takes:

```ts
function buildsFor(commits: number): number {
  let builds = 0;
  for (let left = commits; left > 1; left = Math.ceil(left / 2)) builds += 1;
  return builds;
}

for (const commits of [1_000, 2_000, 4_000, 1_000_000]) {
  console.log(`${commits} commits: ${buildsFor(commits)} builds`);
}
```

```output
1000 commits: 10 builds
2000 commits: 11 builds
4000 commits: 12 builds
1000000 commits: 20 builds
```

Twice as many commits cost one additional build, because the first build already rules out half of them. A thousand times as many cost ten.

## Calculating it

You don't have to count. A logarithm undoes a power: `2 ** 10` is 1,024, so the base 2 logarithm of 1,024 is 10.

```ts
console.log('2 to the power of 10:', 2 ** 10);
console.log('log2 of 1,024:', Math.log2(1_024));
console.log('log2 of 1,000:', Math.log2(1_000).toFixed(2));
console.log('Builds for 1,000 commits:', Math.ceil(Math.log2(1_000)));
```

```output
2 to the power of 10: 1024
log2 of 1,024: 10
log2 of 1,000: 9.97
Builds for 1,000 commits: 10
```

For 1,000 it's slightly less than 10, because 1,000 is slightly less than 1,024. You can't do part of a build, so round up.

## Other bases

You don't always split in two. A database index is a tree of pages, and each page points to a few hundred others. Every page that the database reads therefore rules out all but one of a few hundred parts. The base is that number of parts. `Math.log` doesn't take a base, but dividing two logarithms gives you any base you like:

```ts
const pointersPerPage = 300;
const log = (base: number, value: number) => Math.log(value) / Math.log(base);

for (const rows of [100_000, 10_000_000, 1_000_000_000]) {
  const pages = Math.ceil(log(pointersPerPage, rows));
  console.log(`${rows.toLocaleString('en-US')} rows: ${pages} pages`);
}
```

```output
100,000 rows: 3 pages
10,000,000 rows: 3 pages
1,000,000,000 rows: 4 pages
```

Reading four pages is enough to find one row in a billion. The exact number of pointers depends on the database and on the size of the column, and it changes the result very little.

The division can be off in the last digit. `Math.log(125) / Math.log(5)` gives 3.0000000000000004 instead of 3, and rounding that up gives 4. When you need an exact number of steps, count them in a loop, as in the first example.

Base 10 tells you roughly how many digits a number has. A chart with a **logarithmic scale** uses it to show values of very different sizes: the distance from 10 to 100 is the same as the distance from 100 to 1,000. Look at the numbers on the axis before you read such a chart, because a line that seems to rise gently may be growing ten times with every step.

**Try it:** a build takes 6 minutes. How long does it take to find the cause among 500 commits, and how much longer among 1,000?

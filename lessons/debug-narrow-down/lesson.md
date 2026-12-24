> To **isolate** a bug is to narrow down where it can be until one small piece of code is left. The fastest way is usually a **binary search**: check a point halfway, and keep only the half that has the bug.

Reading a program from top to bottom takes longer the bigger it gets. Halving barely does. With 1,000 places to look, 10 checks are enough, because 1,000 halved ten times is less than 1.

## Check the middle

Data often passes through several steps. This program should print the total distance of three different runs, 5, 8 and 5 km. The answer should be 18.

```ts
interface Run {
  id: number;
  km: number;
}

const readLines = (file: string) => file.split('\n');
const toRuns = (lines: string[]): Run[] =>
  lines.map((line) => {
    const [id, km] = line.split(',');
    return { id: Number(id), km: Number(km) };
  });
const withoutRepeats = (runs: Run[]) =>
  runs.filter((run, index) => runs.findIndex((other) => other.km === run.km) === index);
const totalKm = (runs: Run[]) => runs.reduce((total, run) => total + run.km, 0);

const file = '1,5\n2,8\n3,5';
const runs = toRuns(readLines(file));
console.log('halfway:', runs);
console.log('total:', totalKm(withoutRepeats(runs)));
```

```output
halfway: [ { id: 1, km: 5 }, { id: 2, km: 8 }, { id: 3, km: 5 } ]
total: 13
```

Four steps, and the total is wrong. The halfway point is after `toRuns`. There, all three runs are present and correct, so the first two steps are fine and you don't have to read them. Only `withoutRepeats` and `totalKm` are left.

One more check, after `withoutRepeats`, finds it: only two runs come out. It compares `km` where it should compare `id`, so two different runs of 5 km count as one.

Each check only works if you know what the right value is at that point. Work that out before you look. Otherwise it's easy to believe that whatever you see is right.

## Search through time

If something worked last month and doesn't today, some change broke it. The changes are in order, so you can halve them as well.

```ts
function firstBad(changes: number, isBad: (change: number) => boolean): number {
  let good = 0; // The last change known to work.
  let bad = changes; // The first change known to fail.
  let checks = 0;
  while (bad - good > 1) {
    const middle = Math.floor((good + bad) / 2);
    checks += 1;
    if (isBad(middle)) bad = middle;
    else good = middle;
  }
  console.log(`checked ${checks} of ${changes} changes`);
  return bad;
}

console.log(
  'first bad change:',
  firstBad(1000, (change) => change >= 618),
);
```

```output
checked 10 of 1000 changes
first bad change: 618
```

Git has this built in. You start with `git bisect start`, mark the current version with `git bisect bad`, and mark an old one that worked with `git bisect good` and its commit. Git then takes you to the commit in the middle. You try it, answer `good` or `bad`, and repeat until Git names the first bad commit. `git bisect reset` takes you back to where you were.

This works when there is one point where good turned into bad. If the bug comes and goes, a single check can send you to the wrong half, so make it happen reliably first.

## Other ways to halve

- **The input.** Remove half of the file. If it still fails, throw that half away. If it doesn't, put it back and remove the other half.
- **The code.** Replace one part with a fixed answer that you know is right. If the bug is still there, it isn't in that part.
- **The system.** Call the server directly, without the page. If its answer is right, look at the page.

## Explain it

Answer out loud before you open the points: **something worked last week and is broken today, and there were 200 commits in between. How do you find the cause?**

<details>
<summary>What a good answer covers</summary>

- First a reliable way to tell whether a version is good or bad, ideally a test.
- A binary search over the commits, with `git bisect`: about 8 checks instead of 200.
- It needs one commit known to be good, one known to be bad, and one point where that changed.
- The commit it names is small, so you can read all of it.
- If no commit did it, look at what else changed: configuration, data, a dependency or another service.

</details>

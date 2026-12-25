> **Isolating a bug** is the process of ruling out the parts of a system that work correctly, until only the part that causes the failure is left.

When a bug could be anywhere in a large codebase, reading the code from top to bottom isn't practical, and it takes longer with every feature that you add. It's faster to check a point halfway, and discard the half that can't contain the bug. This is a **binary search**, and it hardly slows down as a system grows: 1,000 possible places take about 10 checks, because halving 1,000 ten times leaves less than one.

The difficult part is knowing what the right value is at the point you check. Work it out before you look. Once you've seen the actual value, it's easy to convince yourself that it's correct.

## Check the data halfway

Suppose a running club imports its members' runs from a file. One member recorded three runs, of 5, 8 and 5 km, and reports that the page shows a total of 13 km instead of 18.

The program handles the file in four steps. It splits the text into lines, converts each line to a run, removes runs that were imported twice, and adds up the distances. A check after the second step divides the work in half:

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

Halfway through, all three runs are present and their distances are right. The first two steps work, so you don't have to read them, and the bug has to be in `withoutRepeats` or `totalKm`.

One more check, between those two, shows that `withoutRepeats` returns only two runs. It compares the distance of each run instead of its `id`, so it treats two different runs of 5 km as the same one.

## Search through earlier versions

When a feature worked last month and fails today, something changed in between. The commits are in order, so you can search your project's history in the same way: test the version halfway between one that works and one that doesn't, and continue with the half in which it broke.

In this example, change 618 of 1,000 introduced the bug. Each check asks whether the version in the middle already has it.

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

Git has this search built in, and does the arithmetic for you:

1. `git bisect start` begins the search.
2. `git bisect bad` marks the current version as broken.
3. `git bisect good <commit>` marks an earlier commit that worked, and Git checks out one in the middle.
4. Test that version and answer `git bisect good` or `git bisect bad`. Repeat until Git names the first bad commit.
5. `git bisect reset` returns you to where you started.

The result is a single commit, which is usually small enough to read in full.

The search assumes that there's one point where the behavior went from good to bad. If the bug is intermittent, a single misleading result sends you into the wrong half, so find a way to [reproduce it](/#/lessons/debug-reproduce) reliably first. If no commit turns out to be responsible, look at what else changed, such as the configuration, the data, a dependency or another service.

## Other things you can halve

- **The input.** Remove half of the file that causes the failure. If it still fails, you don't need the half you removed. If it doesn't, put that half back and remove the other one.
- **The code.** Replace one part with a fixed result that you know is correct. If the bug is still there, that part isn't responsible.
- **The system.** Send the request straight to the server, without the page. If the response is correct, the problem is in the page.

## Explain it

Answer out loud before you open the points: **something worked last week and is broken today, and there were 200 commits in between. How do you find the cause?**

<details>
<summary>What a good answer covers</summary>

- Find a reliable way to tell whether a version is good or bad, ideally an automated test.
- Run a binary search over the commits with `git bisect`, which takes about 8 checks instead of 200.
- It needs one commit that's known to work, one that's known to fail, and a single point where that changed.
- The commit it names is usually small, so you can read all of it.
- If no commit is responsible, look at what else changed: configuration, data, a dependency or another service.

</details>

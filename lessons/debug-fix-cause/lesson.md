> The **root cause** of a bug is the original mistake that led to the failure. Correct it, and the failure stops, along with anything else the mistake was causing.

What people report is the **symptom**. Between the two there's often a chain: a mistake in the code produces a wrong value, that value is passed along, and at some point somebody can see it.

## Follow the value back

In a running app, the total distance shows `NaN` for a member in Berlin. In Germany, twelve and a half is written `12,5`.

```ts
const readKm = (text: string) => Number(text);
const totalKm = (runs: number[]) => runs.reduce((total, km) => total + km, 0);

const runs = ['5', '12,5', '8'].map(readKm);
console.log(runs);
console.log(totalKm(runs));
```

```output
[ 5, NaN, 8 ]
NaN
```

The page shows `NaN` because the total is `NaN`. The total is `NaN` because one run is `NaN`. That run is `NaN` because `readKm` can't read a comma. Asking "why?" until you reach something you can correct is known as the **five whys**, though there's nothing special about five.

## Two fixes that both remove NaN

```ts
const typed = ['5', '12,5', '8'];
const sum = (runs: number[]) => runs.reduce((total, km) => total + km, 0);

// Hides the symptom: whatever isn't a number counts as nothing.
const hidden = sum(typed.map((text) => Number(text) || 0));

// Corrects the cause: a comma is read as a decimal point.
const corrected = sum(typed.map((text) => Number(text.replace(',', '.'))));

console.log(hidden);
console.log(corrected);
```

```output
13
25.5
```

After the first one the page looks healthy, and 12.5 km are missing. That's worse than `NaN`, because nobody can tell that 13 is wrong. The mistake is still there. It just no longer shows itself.

Some signs that a fix only covers the symptom:

- It adds a check for one special case, and you can't say why that case happens.
- It catches an error and does nothing with it.
- It adds a delay or a retry, and "then it works".
- It's far away from the place where the value went wrong.

## Before you call it fixed

1. **Does the cause explain everything in the report?** If it explains three out of four facts, there may be a second bug.
2. **Is the same mistake anywhere else?** Search for it. People repeat their mistakes, and code gets copied.
3. **What did it leave behind?** Fixing the code doesn't repair wrong data that was already saved.

## When the symptom comes first

If a live site is broken, get it working again first, for example by going back to the previous version. That's called **mitigation**. It's the right first step as long as it isn't the last one. Then look for the root cause without people waiting for you.

A **workaround** is similar: a way to avoid the bug without correcting it. Sometimes you need one, for example when the bug is in a library. Say so in a comment, with a link to the bug, so that somebody can remove it later.

## Explain it

Answer out loud before you open the points: **how do you know that you've fixed the cause and not just the symptom?**

<details>
<summary>What a good answer covers</summary>

- You can explain each step from the mistake to what the person saw.
- That explanation covers every fact in the report.
- The fix is where the value first goes wrong, not where the error shows.
- The original steps no longer reproduce the bug, and undoing the fix brings it back.
- In an outage, mitigate first, for example with a rollback, and then fix the root cause.

</details>

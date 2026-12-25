> The **root cause** of a bug is the underlying mistake that leads to the failure. The failure that people see and report is the **symptom**.

The two are often far apart. A mistake in one function produces an incorrect value, other functions pass it along, and it finally shows up on a page whose own code is fine. Because the report describes that page, it's tempting to repair the page. The complaint goes away, but the mistake is still in the code and can cause other failures.

A fix for the root cause removes the symptom and everything else that the mistake was causing. Getting there takes longer, because you have to follow the incorrect value back to where it was created.

## Trace the value back

Suppose a company pays its employees for the distance they drive on business trips. They type each distance into a form, and the page shows the total. An employee in Berlin reports a total of "NaN km". In Germany, twelve and a half is written `12,5`, with a comma, and that's what they typed for one of the trips.

```ts
const readKm = (text: string) => Number(text);
const totalKm = (trips: number[]) => trips.reduce((total, km) => total + km, 0);

const trips = ['5', '12,5', '8'].map(readKm);
console.log(trips);
console.log(totalKm(trips));
```

```output
[ 5, NaN, 8 ]
NaN
```

The total is `NaN` because one of the distances is `NaN`, and adding `NaN` to any number gives `NaN`. That distance is `NaN` because `Number` accepts only a point as the decimal separator, and not a comma.

Asking "why?" repeatedly like this is a technique known as the **five whys**. The number itself doesn't matter. Continue until you reach a mistake that you can correct.

## Compare two fixes

Both of these changes remove `NaN` from the page:

```ts
const typed = ['5', '12,5', '8'];
const sum = (trips: number[]) => trips.reduce((total, km) => total + km, 0);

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

With the first change, the employee is paid for 13 km instead of 25.5. That's worse than the original bug, because `NaN` was obviously wrong, while 13 looks like a normal total and nobody has a reason to question it. The second change corrects the value where it first goes wrong, so everything that uses it is correct too.

These are common signs that a fix covers only the symptom:

- It handles one special case, and you can't explain why that case occurs.
- It catches an error and ignores it.
- It adds a delay or a retry, and nobody knows why that helps.
- It's far away from the place where the value first went wrong.

## Before you call it fixed

1. **Does the cause explain everything in the report?** If it accounts for three facts out of four, there may be a second bug.
2. **Does the bug come back when you undo the fix?** Follow the original steps with the fix and without it. If the bug is gone either way, something else made it disappear.
3. **Does the same mistake exist anywhere else?** Code gets copied, and its mistakes are copied with it, so search for the same pattern.
4. **What did it leave behind?** Correcting the code doesn't repair the incorrect data that was already saved.

## When the fix can't wait

During an outage, restoring the service comes first, for example by rolling back to the previous version. This is called **mitigation**. It limits the damage and gives you time to look for the root cause without customers waiting. The mistake is still there, though, so the work isn't finished once the service is back.

A **workaround** avoids a bug without correcting it. It's reasonable when you can't correct the cause yourself, such as a bug in a library. Explain it in a comment that links to the bug report, so that someone can remove the workaround once the library is fixed.

## Explain it

Answer out loud before you open the points: **how do you know that you've fixed the cause and not just the symptom?**

<details>
<summary>What a good answer covers</summary>

- You can explain each step from the mistake to what people saw.
- That explanation accounts for every fact in the report.
- The fix is where the value first goes wrong, and not where the failure shows up.
- The original steps no longer reproduce the bug, and undoing the fix brings it back.
- In an outage, mitigate first, for example with a rollback, and then fix the root cause.

</details>

> **Reproducing a bug** is the process of recreating an issue, often one found in production, under conditions that you control.

When debugging software, your first goal should be to reproduce the issue. Being able to do so consistently gives you a reliable way to investigate its cause, validate your assumptions, and verify that your fix works.

However, reproducing an issue isn't always as simple as following a customer's reported steps. Differences in application state, data, configuration, and execution timing can all influence whether a bug occurs.

## Start with the bug report

Most investigations begin with someone else's description of the problem, so the quality of that description directly affects how quickly you can reproduce it. A useful report has three parts. The example here comes from a fitness app that shows how many minutes you take, on average, to run a kilometer.

| Part               | What it describes                     | Example                                         |
| ------------------ | ------------------------------------- | ----------------------------------------------- |
| Steps to reproduce | The actions taken, and the data used  | Created an account today and opened "My runs"   |
| Expected result    | The correct behavior                  | A message that there are no runs to average yet |
| Actual result      | The behavior observed, quoted exactly | "Your average is NaN minutes per km"            |

If a part is missing, ask for it before you start reading code. Without the expected result, you can't tell a bug from a misunderstanding of the feature, and without the exact wording of the actual result, you can't be sure that the failure you reproduce is the one that was reported.

## Recreate the same conditions

This is the function that calculates the average in that report, called with the kind of input its author would naturally have tried:

```ts
interface Run {
  km: number;
  minutes: number;
}

function minutesPerKm(runs: Run[]): number {
  let km = 0;
  let minutes = 0;
  for (const run of runs) {
    km += run.km;
    minutes += run.minutes;
  }
  return minutes / km;
}

console.log(
  minutesPerKm([
    { km: 5, minutes: 30 },
    { km: 10, minutes: 66 },
  ]),
);
```

```output
6.4
```

The result is correct, but it says nothing about the reported problem, because the conditions are different. The customer created their account today, so their list of runs is empty. To recreate that situation, add this line to the example and run it:

`console.log(minutesPerKm([]));`

It prints `NaN`, short for "not a number", which is what JavaScript returns when you divide 0 by 0. This matches the report, and it also narrows the investigation: the bug appears without the app, an account or a network connection, so its cause has to be in this function and the data it receives.

## Reduce it to the smallest example

Failures in real systems usually come with unrelated detail, such as a large data set or several services working together. That detail slows down every attempt and leaves you with more code to search, so remove one thing at a time and check that the code still fails in the same way. If the error changes, you may have found a different bug, so restore the last thing you removed. What remains is a **minimal reproducible example**: the smallest input and the least code that still show the bug.

In the next example, a page that lists four members crashes. Calling the function with each name separately shows which one is responsible.

```ts
function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

for (const name of ['Ada Moreno', 'li wei', 'Sam  Okafor', 'Noor']) {
  try {
    console.log(`"${name}" gives ${initials(name)}`);
  } catch {
    console.log(`"${name}" fails`);
  }
}
```

```output
"Ada Moreno" gives AM
"li wei" gives LW
"Sam  Okafor" fails
"Noor" gives N
```

The third name has two consecutive spaces, so `split` returns an empty string between them, and an empty string has no first character to capitalize. A crash that affected a whole page now comes down to one function and one short name, which makes the cause much easier to see. The same example can later become a [regression test](/#/lessons/debug-regression-test).

## When you can't reproduce it

If the same steps work on your machine, at least one condition is different for the person who reported the problem. The logs from the time of the failure often show which one. If they don't, compare the two situations one condition at a time:

- **Data and state.** Their account may hold something that yours doesn't, such as an empty list, a very long name or a record that predates the current validation rules. An expired session or a stale cache matters too. If you're allowed to, test with a copy of their data that has the personal details removed.
- **Version.** They may be running an older or a newer release than yours.
- **Configuration.** The browser, operating system, language, time zone and feature flags can all change how the same code behaves.
- **Timing.** Double clicks, slow networks and simultaneous requests change the order in which things happen, and some bugs depend on the date.

A bug that occurs only some of the time is called **intermittent**, and a test that both passes and fails without any change to the code is called **flaky**. They can look random, but they usually depend on a condition that you don't control yet, such as timing or order. Run the steps many times, record what was different whenever they failed, and try to force that condition, for example by delaying a response on purpose.

If you still can't reproduce the bug, add logging that would explain the next occurrence, and be open about the fact that the cause is unknown. Releasing a fix that you can't verify is a risk, because if the reports stop, you won't know whether you solved the problem or the conditions simply haven't come up again.

## Explain it

Answer out loud before you open the points: **a customer reports a bug and you can't reproduce it. What do you do?**

<details>
<summary>What a good answer covers</summary>

- Get the exact steps, the expected result and the actual result, including the error message or a screenshot.
- Check the logs from the time of the failure.
- Compare the conditions one at a time: data and state, version, configuration and timing.
- Test with a copy of the customer's data, without the personal details, instead of your own account.
- If you still can't reproduce it, add logging that would explain the next occurrence. Don't release a guess as a fix, because you couldn't verify it.

</details>

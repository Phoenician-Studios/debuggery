> To **reproduce** a bug is to make it happen again on purpose, with steps that you can repeat.

Do this before anything else. While you look for the cause, those steps let you try things and see what changes. At the end, they tell you whether the bug is gone.

A useful bug report has three parts. When one is missing, ask for it.

| Part               | The question it answers         | Example                                   |
| ------------------ | ------------------------------- | ----------------------------------------- |
| Steps to reproduce | What did you do, and with what? | Signed up today and opened "My running"   |
| Expected result    | What should have happened?      | A pace, or a note that there are no runs  |
| Actual result      | What happened, word for word?   | "Your average pace is NaN minutes per km" |

## Use what they used

The report above comes from a running app. This is the function behind that page, tried the way its author probably tried it.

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

That works, and it proves very little, because it isn't what the person with the problem did. They signed up today, so they have no runs. Add this line to the example and run it:

`console.log(minutesPerKm([]));`

It prints `NaN`, which is what they saw. Dividing 0 by 0 gives `NaN`, short for "not a number". The bug is reproduced, and the steps fit in one line.

## Make it smaller

A real failure often comes with a lot of data. Remove whatever the bug doesn't need, checking each time that it still fails. What's left is a **minimal reproducible example**: the smallest input and the least code that still show the bug.

Here, a page with four members crashes. Trying them one at a time shows which one matters.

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

The third name has two spaces in the middle, so `split` returns an empty string between them, and an empty string has no first character. Now the example is one short name, and the cause is almost visible.

## When it won't happen for you

If the same steps work on your machine, something is different between you and the person who reported it. Compare one thing at a time:

- **The data.** Their account, their settings, an empty list, a very long name.
- **The version.** What they're running may be older or newer than your copy.
- **The environment.** Another browser, phone, operating system, language or time zone.
- **The timing.** Two clicks in a row, a slow network, two people at once, the end of the month.

A bug that only shows up some of the time is called **intermittent**, and a test that does that is called **flaky**. It still has a cause. Something you haven't controlled yet, usually timing or order, changes between two runs. Repeat the steps many times and write down what was different when it failed.

## Explain it

Answer out loud before you open the points: **a customer reports a bug and you can't reproduce it. What do you do?**

<details>
<summary>What a good answer covers</summary>

- Get the exact steps, the expected result and the actual result, with the error message or a screenshot.
- Look for what differs: data, version, environment and timing.
- Use their data, or a safe copy of it, instead of your own.
- Check the logs from the time it happened.
- If it still can't be reproduced, add logging that would explain the next failure. Don't ship a guess as a fix.

</details>

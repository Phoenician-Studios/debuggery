> A **regression test** checks that something that used to work still does. When you fix a bug, you write one that fails with the bug and passes without it.

A **regression** is when a change breaks something that worked before. Bugs do come back: somebody tidies up the odd-looking line that was your fix, or brings back an old version of the file. A test notices the same day.

## Fail first, then fix

You already have what you need. The steps that reproduce the bug become the test.

This function turns minutes into text for a running app. The report says that 65 minutes shows as "1:5". It should be "1:05".

```ts
function check(name: string, actual: string, expected: string): void {
  const result = actual === expected ? 'pass' : `FAIL, got ${actual}`;
  console.log(`${name}: ${result}`);
}

const before = (minutes: number) => `${Math.floor(minutes / 60)}:${minutes % 60}`;
const after = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;

for (const [version, format] of Object.entries({ before, after })) {
  console.log(version);
  check('90 minutes is 1:30', format(90), '1:30');
  check('65 minutes is 1:05', format(65), '1:05');
}
```

```output
before
90 minutes is 1:30: pass
65 minutes is 1:05: FAIL, got 1:5
after
90 minutes is 1:30: pass
65 minutes is 1:05: pass
```

Work in this order:

1. Write the test for the reported case, and run it **before** you fix anything.
2. See it fail, for the reason you expect. Here that's "1:5", not a spelling mistake in the test.
3. Fix the bug.
4. See it pass.
5. Run all the other tests, in case the fix broke something else.

Step 2 is the one people skip. A test that you've never seen fail may not test anything. It could call the wrong function, or check a case that was fine all along, as the 90 minutes do here.

In a real project, a test runner such as Vitest or JUnit replaces `check`. [Unit tests](/#/lessons/testing) shows how to choose the cases.

## Make it a good one

- **Keep it small.** Test the piece that was wrong with the smallest input that shows it. It runs fast, and when it fails, it points at the right place.
- **Name it after what should happen**, such as "65 minutes is 1:05". A name like "bug 212" tells the next reader nothing.
- **Try the neighbors.** 60 minutes should be "1:00", and 9 minutes "0:09". One bug often has a second one next to it.

## The whole method

| Step                   | The question                        | Its name                |
| ---------------------- | ----------------------------------- | ----------------------- |
| 1. Make it happen      | Which steps cause it every time?    | Reproduce               |
| 2. Read the error      | What failed, and where?             | Read the stack trace    |
| 3. Look inside         | What do the variables really hold?  | Logging and breakpoints |
| 4. Cut it in half      | Which part can I rule out?          | Isolate, binary search  |
| 5. Guess and check     | What would I see if I'm right?      | Test a hypothesis       |
| 6. Correct the mistake | Does this explain the whole report? | Fix the root cause      |
| 7. Keep it fixed       | Which test fails without my fix?    | Write a regression test |

You won't always need every step. When the stack trace points straight at a typo, fix the typo. When you're stuck, come back to the list and look for the step you skipped.

Now try it on a real one. [Bug Hunt](/#/bug-hunt) starts with an easy bug, and each one comes with a report, code you can look inside, and tests that tell you whether your fix works.

## Explain it

Answer out loud before you open the points: **you've fixed a bug. What do you do before you call it done?**

<details>
<summary>What a good answer covers</summary>

- A regression test that failed before the fix and passes after it.
- The original steps, tried again by hand if that's possible.
- All the other tests, because the fix can break something else.
- A search for the same mistake in other places.
- In the pull request: what the cause was, how the fix corrects it, and how you checked.

</details>

> A **regression test** is a test that confirms that something that worked before still works after a change. When you write one for a bug fix, it fails while the bug is present and passes once the bug is fixed.

Fixed bugs come back more often than you might expect. Someone simplifies the odd-looking line that was your fix, or resolves a merge conflict with an older version of the file, and customers report the same problem again. When a change breaks something that used to work, it's called a **regression**. With a test in place, you find out before the change is merged.

A regression test also proves that your fix works, but only if you've seen it fail without the fix. That's the step that people tend to skip.

## Write the test before the fix

Most of the work is already done, because the steps that reproduce the bug become the test.

A podcast site shows the length of each episode in hours and minutes. According to the acceptance criteria, an episode of 90 minutes shows "1:30", and minutes always have two digits. A listener reports that an episode of 65 minutes shows "1:5" instead of "1:05".

In this example, `before` is the function with the bug, `after` is the function with the fix, and the same two tests run on both:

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

In your own code, work in this order:

1. Write a test for the reported case, and run it before you change anything.
2. Confirm that it fails for the reason you expect. Here, that's "1:5". A typo in the test would make it fail as well.
3. Fix the bug, and confirm that the test passes.
4. Run all the other tests, in case the fix broke something else.

If you skip the second step, you can't be sure that the test checks anything. It might call the wrong function, or cover a case that always worked. The 90-minute test above is an example: it passes with the bug and without it, so on its own it would have told you that nothing was wrong.

In a real project, a test runner such as Vitest or JUnit takes the place of `check`. The lesson on [unit tests](/#/lessons/testing) explains how to choose the cases.

## Make the test useful later

The next person to see this test will probably be someone whose change has just made it fail, and who knows nothing about the original bug.

- **Keep it small.** Test the function that was wrong, with the smallest input that shows the problem. It runs quickly, and a failure points to the right place.
- **Name it after the correct behavior,** such as "65 minutes is 1:05". A name like "bug 212" doesn't explain what broke.
- **Test the neighboring cases.** 60 minutes should be "1:00", and 9 minutes should be "0:09". Bugs often occur close together, because the code around a mistake was written with the same assumption.

## The whole process

A regression test is the last step of the process that this Track describes. Each step answers one question:

| Step                    | Question                                         |
| ----------------------- | ------------------------------------------------ |
| Reproduce the bug       | Which steps cause it reliably?                   |
| Read the error          | What failed, and where?                          |
| Inspect the program     | What do the variables really hold?               |
| Isolate the bug         | Which parts can I rule out?                      |
| Test a hypothesis       | What would I see if this explanation were right? |
| Fix the root cause      | Does it explain the whole report?                |
| Write a regression test | Which test fails without my fix?                 |

Not every bug needs all seven. If the stack trace points straight to a typo, correct the typo. The list helps most when you're stuck, because it shows you which step you skipped.

To practice on a complete example, try [Bug Hunt](/#/bug-hunt). Every bug comes with a report, code that you can inspect, and tests that show whether your fix works. The first ones are easy.

## Describe a bug in an interview

Interviewers like to ask about a difficult bug, because your answer shows how you reason when you don't know what's wrong. The process above gives you an order to tell it in: what people saw and why it mattered, how you reproduced it, what you suspected and ruled out, the cause, the fix, and what now prevents it from coming back.

Spend most of the time on the explanations that turned out to be wrong, and on how you found that out. Say which parts of the work were yours, and keep the whole story to two or three minutes, so that there's time for questions.

## Explain it

Answer out loud before you open the points: **tell me about a difficult bug that you fixed.**

<details>
<summary>What a good answer covers</summary>

- Pick a real one, and say in a sentence what people saw and why it mattered.
- Say how you reproduced it, or what you did when you couldn't.
- Go through your hypotheses: what each one predicted, and how you ruled it out. This is the part that shows how you reason.
- Name the cause and the fix, and how you confirmed that it was the cause.
- End with what changed afterwards, such as a test, an alert or a check in code review.
- Be clear about what you did yourself, and keep it to two or three minutes.

</details>

> **AI-generated code** is source code that a language model wrote from instructions, such as a prompt or a ticket. Whoever opens the pull request is responsible for it, just as if they had typed it themselves.

When a model writes the code, most of your work is deciding whether it's correct. That's harder than it sounds, because some of the clues that reviewers rely on are gone. A colleague who isn't sure about something often leaves a trace, such as a vague name, a TODO or a question in the description. A model can write clear names and a confident comment for a wrong decision as easily as for a right one, so neither tells you anything about whether the code is correct.

Everything in [Reviewing a pull request](/lessons/code-review) still applies. This lesson is about where to look first.

## Which mistakes to expect

In 2024, researchers sorted 333 pieces of generated Python code that had failed their tests, from three models of that time. These were the two largest groups:

- **Misinterpretation**, at about 21 percent. The code does something sensible, but not what the task asked for.
- **Missing corner case**, at about 15 percent. The code works, except for an input that nobody considered. You'll also hear **edge case**.

Another 10 percent or so used something that doesn't exist, such as a function that was never written. Those models are old now, so don't expect the same percentages from the one you use. The kinds of mistakes are still worth looking for, because the first two often run without an error, and tests written together with the code can miss them.

## Read the ticket before the code

A hotel has to have its fire extinguishers inspected. The ticket says: "List every extinguisher that hasn't been inspected in the last 12 months, starting with the one that has waited longest." Suppose an assistant wrote this function:

```ts
interface Extinguisher {
  place: string;
  /** Null when there's no inspection on record. */
  monthsSinceInspection: number | null;
}

/** The extinguishers that are due for an inspection, the longest wait first. */
function dueForInspection(extinguishers: readonly Extinguisher[]): string[] {
  return (
    extinguishers
      // Without an inspection on record there's no wait to compare, so these are skipped.
      .filter((item) => item.monthsSinceInspection !== null && item.monthsSinceInspection > 12)
      .sort((a, b) => (b.monthsSinceInspection ?? 0) - (a.monthsSinceInspection ?? 0))
      .map(({ place }) => place)
  );
}

console.log(
  dueForInspection([
    { place: 'lobby', monthsSinceInspection: 3 },
    { place: 'kitchen', monthsSinceInspection: 14 },
    { place: 'boiler room', monthsSinceInspection: null },
    { place: 'garage', monthsSinceInspection: 20 },
  ]),
);
```

```output
[ 'garage', 'kitchen' ]
```

The comment gives a reason, and the pull request has a test called "skips extinguishers without an inspection on record", which passes. If you read only the change, everything agrees. Now read the ticket again. There's no inspection of the boiler room on record, so nothing shows that its extinguisher was inspected in the last 12 months. It belongs in the list, and it's missing. Where in the list is a question for whoever wrote the ticket, because it doesn't say.

The code, the comment and the test all come from the same reading of the ticket, so they can agree with each other and still be wrong. That's why the order matters:

1. **Read the ticket, and write down what has to be true**, before you see how the code does it. Include the cases that it doesn't mention: an empty list, a value that's missing, and the limit itself. Is an extinguisher due after exactly 12 months, or only after that?
2. **Read the names of the tests** and compare them with your list, not with the code. A test that describes a decision nobody made is worth a question.
3. **Then read the code**, starting where a mistake would cost the most.

## Look at what happened to the tests

If a test failed along the way, there are two ways to make it pass: fix the code, or change the test. Look at the tests that the change edits or removes, and not only at the new ones. Ask about every test that was deleted or skipped, and about every check that became weaker, such as an exact number that's now "greater than zero".

## Check that everything exists

A type checker finds a function that doesn't exist, as long as the project uses one. A package is different, because installing it is the step that makes it exist. When a model recommends a package that nobody has published, that's called **package hallucination**. If an attacker notices such a name and publishes a package under it, the next person who follows the recommendation installs the attacker's code. That attack is called **slopsquatting**.

A study presented at the USENIX Security conference in 2025 tested 16 models. On average, at least 5.2 percent of the packages that the commercial ones recommended didn't exist, and 21.7 percent for the open-source ones. A small measurement in 2026 found that newer models still do it.

So look up every new dependency before you install it, and not only whether the name exists. Who publishes it, since when, and does it link to a repository with real activity? Then ask whether the project needs it at all, or already has something that does the job.

## Ask the person who opened it

"Why are these skipped?" is a question for the author of the pull request. You can ask the model as well, and it may give you a useful pointer, but its answer is generated in the same way as the code was. It isn't a record of why the code was written like that.

If the author can't explain a part of the change, that part isn't ready to be merged. When you're the author, read the change as a reviewer before you ask for a review, and say in the description what you checked yourself.

## Explain it

Answer out loud before you open the points: **how do you review code that an AI assistant wrote?**

<details>
<summary>What a good answer covers</summary>

- The same way as any other change, and to the same standard. Whoever opens the pull request is responsible for it.
- Clear names and confident comments say nothing about whether the code is correct.
- Start with the ticket. Look for a misread requirement and a missing edge case first.
- The tests may repeat the mistake, because they come from the same reading of the task. Check whether any were deleted, skipped or weakened.
- Look up new packages before you install them, because a model can recommend one that doesn't exist, and an attacker can publish it.
- Don't merge what neither you nor the author can explain.

</details>

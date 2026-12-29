> **Property-based testing** is the practice of checking a rule that has to hold for every input, called a **property**, by running the code with many generated inputs and looking for one that breaks the rule.

Most tests are examples: for this input, I expect that result. They only cover the inputs that somebody thought of, and that's a problem when you review a change. You suspect that something is wrong, all the tests pass, and you can't name the input that would prove it. With a property, you say what must always be true and let the computer search for the input.

## Start with a promise

A photo archive keeps all the labels of a photo in one string. A change adds two functions for it, and the description says: "Commas inside a label are escaped, so a photo gets its labels back exactly as they were."

That sentence is a property. Whatever the labels are, `load(save(labels))` has to return the same ones. So take a few awkward labels, build every list that has up to two of them, and check them all:

```ts
const save = (labels: readonly string[]) =>
  labels.map((label) => label.replaceAll(',', '%2C')).join(',');
const load = (saved: string) => saved.split(',').map((label) => label.replaceAll('%2C', ','));

const some = ['sea', 'red, blue', '%2C'];
const pairs = some.flatMap((first) => some.map((second) => [first, second]));
const lists = [[], ...some.map((only) => [only]), ...pairs];

let broken = 0;
for (const labels of lists) {
  const before = JSON.stringify(labels);
  const after = JSON.stringify(load(save(labels)));
  if (after === before) continue;
  broken++;
  if (broken <= 2) console.log(`${before} came back as ${after}`);
}
console.log(`${broken} of ${lists.length} lists came back different`);
```

```output
[] came back as [""]
["%2C"] came back as [","]
7 of 13 lists came back different
```

An input that breaks a property is called a **counterexample**, and here are two that are easy to miss. A photo without labels comes back with one empty label, because splitting an empty string gives a list with an empty string in it. And a label that already contains `%2C`, perhaps because somebody copied it from a web address, comes back as a comma. The function escapes commas, but not its own escape code. If you replace both functions with `JSON.stringify` and `JSON.parse`, all 13 lists come back as they were.

Small inputs are enough surprisingly often, and they have an advantage: the counterexample is small as well, so you can see at once what's wrong with it. Libraries take this further. **fast-check** for TypeScript, **Hypothesis** for Python and **jqwik** for Java generate a hundred or more random inputs, and when one fails, they look for a simpler one that fails too. That's called **shrinking**. Of the three, jqwik only gets fixes these days, and no new features.

## Where to find a property

The hard part is thinking of a rule that doesn't repeat the code. If the test calculates the price in the same way as the function does, both make the same mistake. These questions help:

| Question                                 | Example                                                                   |
| ---------------------------------------- | ------------------------------------------------------------------------- |
| Can you undo it?                         | Saving and loading gives back the same thing. This is a **round trip**.   |
| What must never be lost or added?        | Sorting a list keeps every item, and it doesn't add any.                  |
| What must always be true?                | A prepaid card is never below zero. A rule like that is an **invariant**. |
| What happens if you do it twice?         | Removing duplicates a second time changes nothing. It's **idempotent**.   |
| Does the order matter?                   | Parcels have the same total weight in whatever order they arrive.         |
| Is there a slow way that's surely right? | A fast search finds the same items as a loop that looks at each of them.  |

Descriptions are a good place to look. Words such as "always", "never", "every" and "exactly" often announce a property, and so does a comment above a function.

Some mistakes depend on the timing and not on the input: something else happens between a check and the action that relies on it. To show one of those, write a [test double](/lessons/testing-fakes) that does the other thing at exactly that moment.

## Turn the counterexample into a test

A failing test shows what the code does, so the discussion can move on to what it should do. In your review, give the smallest input, what you got and what you expected: "For a photo without labels, `load(save([]))` returns one empty label. I'd expect none." Then suggest an ordinary test for that case, so that it stays covered as a [regression test](/lessons/debug-regression-test). Whether the project also keeps the property is up to the team.

You can also check the tests that are already there. **Mutation testing** makes small changes to the code, such as `>` instead of `>=`, and runs the tests for each one. If they still pass, either nothing checks that behavior, or the change makes no difference, which is called an **equivalent mutant**. Stryker for TypeScript and PIT for Java do this for a whole project. In a review you can do it by hand for the one line that worries you, as described in [Unit tests](/lessons/testing).

## What it costs

Properties take longer to think of than examples, and a hundred inputs take longer to run than three. Random inputs can also fail on a build where nobody changed that code. If the property is right, the bug was there before, but it turns up at a bad time, so the libraries let you repeat a failing run. And a property tells a reader less than an example does. Keep the examples that show how the function is meant to be used, and add a property where the rules are strict and the inputs are many: parsing, money, dates and anything that's saved and read back.

## Explain it

Answer out loud before you open the points: **how would you test code when you can't think of the input that breaks it?**

<details>
<summary>What a good answer covers</summary>

- Find a rule that holds for every input, such as "saving and loading gives back the same thing".
- Generate many inputs, start with small ones, and look for a counterexample.
- Libraries such as fast-check, Hypothesis and jqwik generate the inputs and shrink a failing one.
- The rule must not repeat the code, or both make the same mistake.
- If the problem depends on timing, use a test double that does the other thing between the two steps.
- Keep the counterexample as an ordinary regression test.

</details>

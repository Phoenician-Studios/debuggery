> A **hypothesis** is a proposed explanation for a bug that you can test, because it predicts a result that you can check.

Most bugs have more than one plausible explanation, and the first one that comes to mind is often wrong. If you test an explanation before you act on it, you avoid changing code that was never the problem, and you don't release a fix that turns out not to work.

To be testable, an explanation has to be specific. "Something is wrong with the ratings" isn't a hypothesis, because no result could contradict it. "The average is rounded down" is one, because you know what you'd see if it were true: ratings of 4 and 5 would give 4, and not 4.5.

## Predict the result before you test

Consider a film site that shows the average rating of each film. The average should include only the people who gave a rating. Three people watched a film: two of them rated it 4 and 5 stars, and the third left the rating empty. The page should show 4.5, but it shows 3.

Two hypotheses account for this, because each of them divides the total of 9 stars by 3 instead of 2. To tell them apart, you need a test where they predict different results, such as a film with ratings of 4 and 5 and no empty one:

| Hypothesis                            | Prediction  |
| ------------------------------------- | ----------- |
| It divides by one too many            | 9 / 3 = 3   |
| An empty rating is counted as 0 stars | 9 / 2 = 4.5 |

Write the predictions down before you run the test, so that you can't adjust them to fit the result afterwards.

```ts
type Rating = number | null;

function average(ratings: Rating[]): number {
  let total = 0;
  for (const rating of ratings) total += rating ?? 0;
  return total / ratings.length;
}

console.log('as reported:', average([4, 5, null]));
console.log('only 4 and 5:', average([4, 5]));
```

```output
as reported: 3
only 4 and 5: 4.5
```

The result is 4.5, so you can rule out the first hypothesis, and that's progress even though the bug is still there. The second one predicted this result, and the code confirms it: `rating ?? 0` replaces the empty rating with 0, and `ratings.length` still counts it.

Not every test can separate two hypotheses. A film with one rating of 5 and one empty rating shows 2.5, which looks like evidence that empty ratings count as 0. But dividing by one too many also gives 5 / 2, so you'd have learned nothing.

This way of working is the **scientific method**, applied to a program: observe, form a hypothesis, predict, test, and use the result to form a better one.

## Change one thing at a time

If you change three things and the bug disappears, you don't know which of them fixed it, or whether the other two introduced a new problem. Make one change, test it, and undo it if it didn't help.

Keep a short record of what you tried and what happened, because after an hour it's hard to remember what you've already ruled out. When several hypotheses are left, start with the one that's quickest to check, and not the one that you find most convincing.

Before you call something the cause, make sure that it accounts for everything in the report, and that you can make the bug appear and disappear by changing that one thing.

## When you run out of hypotheses

If none of your explanations survive, something that you believe about the program is probably wrong. List what you're taking for granted, and check the simplest assumptions first:

- Is this the version of the code that's running?
- Is this function called at all?
- Is this the file that you're editing?

Explaining the code out loud, line by line, helps for the same reason, because you have to say what each line does and not what you intended it to do. This is known as **rubber duck debugging**, after a story in _The Pragmatic Programmer_ about a developer who explains code to a toy duck.

## Explain it

Answer out loud before you open the points: **tell me how you go about finding the cause of a bug.**

<details>
<summary>What a good answer covers</summary>

- Reproduce it, and read the error and the logs.
- Narrow down where it can be.
- Form a hypothesis that accounts for everything you've seen, and say what it predicts.
- Test it with one change or one observation. If the prediction is wrong, drop the hypothesis and use what you learned.
- Don't call it the cause until you can make the bug appear and disappear by changing that one thing.

</details>

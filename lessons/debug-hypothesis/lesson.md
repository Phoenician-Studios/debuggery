> A **hypothesis** is a possible explanation of the bug that you can test, because it predicts something that you can check.

"Something is wrong with the ratings" isn't a hypothesis. Nothing you could see would prove it wrong. "Ratings are rounded down" is one, because it says what you'd find if you looked.

## Predict, then look

A film page shows an average of 3 stars. Three people watched the film. Two gave it 4 and 5 stars, and the third left the rating empty. The expected average is 4.5.

Two explanations fit. Both turn the total of 9 stars into 9 / 3, which is 3.

| Hypothesis                            | Prediction for a film rated only 4 and 5 |
| ------------------------------------- | ---------------------------------------- |
| It divides by one more than it should | 9 / 3, so it shows 3                     |
| An empty rating is counted as 0 stars | Nothing is empty, so it shows 4.5        |

Write the prediction down before you run anything. Then run the test whose result would be different.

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

It shows 4.5, so the first hypothesis is wrong. That's progress: you can cross it off the list. The second one predicted this result, so it's still standing.

Choose your test with care. A film with a 5 and an empty rating shows 2.5 stars, and that looks like proof that empty ratings count as 0. But the first hypothesis predicts 2.5 as well. A test only helps when your hypotheses expect different results from it.

This is the **scientific method** used on a program: look at what you know, form a hypothesis, predict, test, and use the result to form a better one.

## Change one thing at a time

If you change three things and the bug goes away, you don't know which one did it, or whether the other two broke something else. So:

- Make one change, test it, and undo it if it didn't help.
- Keep a short list of what you tried and what happened. After an hour you will have forgotten the first ones.
- Start with the hypothesis that's quickest to check, not the one you like most.

## When you run out of ideas

Something you believe about the program is false. List what you're taking for granted, and check the easy ones first: is this the version you think is running? Is this function called at all? Is this the file you're editing?

Explaining the code out loud, line by line, helps too. It makes you say what each line really does, rather than what you meant. It's known as **rubber duck debugging**, after a story in _The Pragmatic Programmer_ about somebody who explains their code to a toy duck.

## Explain it

Answer out loud before you open the points: **tell me how you go about finding the cause of a bug.**

<details>
<summary>What a good answer covers</summary>

- Reproduce it, and read the error and the logs.
- Narrow down where it can be.
- Form a hypothesis that explains everything seen so far, and say what it predicts.
- Test it with one change or one observation. If the prediction is wrong, drop it and use what you learned.
- Don't call it the cause until you can turn the bug on and off by changing it.

</details>

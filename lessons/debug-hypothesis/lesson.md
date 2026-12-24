> A **hypothesis** is a possible explanation of the bug that you can test, because it predicts something that you can check.

"Something is wrong with the ratings" isn't a hypothesis. Nothing you could see would prove it wrong. "Ratings are rounded down" is one, because it says what you'd find if you looked.

## Predict, then look

A film page shows an average of 3 stars. Three people watched it. Two gave it 4 and 5 stars, and the third left the rating empty. The expected average is 4.5.

| Hypothesis                        | If it's true, then                                    |
| --------------------------------- | ----------------------------------------------------- |
| The average is rounded            | A film with only the ratings 4 and 5 is wrong as well |
| An empty rating is counted as a 0 | A film with one 5 and one empty rating shows 2.5      |

Write the prediction down before you run anything. Then run the test that would show a difference.

```ts
type Rating = number | null;

function average(ratings: Rating[]): number {
  let total = 0;
  for (const rating of ratings) total += rating ?? 0;
  return total / ratings.length;
}

console.log('as reported:', average([4, 5, null]));
console.log('only 4 and 5:', average([4, 5]));
console.log('5 and empty:', average([5, null]));
```

```output
as reported: 3
only 4 and 5: 4.5
5 and empty: 2.5
```

The second line is right, so nothing is rounded, and the first hypothesis is wrong. That's progress: you never have to think about it again. The third line is what the second hypothesis predicted.

A correct prediction supports a hypothesis. It's strongest when no other explanation predicts the same thing, so prefer a test where your hypotheses disagree. Here, the 2.5 fits an empty rating that counts as 0, and doesn't fit rounding.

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

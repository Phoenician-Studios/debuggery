> A **condition** is an expression that decides which code runs. A **loop** runs the same code repeatedly, for as long as a condition holds or once for each item in a collection.

Every rule in a program ends up as one of these two: only members get a discount, or every line of an invoice counts toward the total. They're simple to write, and many everyday bugs come from their edges, such as a value that's exactly at the limit, an empty list, or a loop that runs one time too many.

## Conditions

This program describes the weather. It tries the conditions from top to bottom, runs the first block whose condition holds, and skips the rest:

```in-language
conditions
```

Because the order matters, start with the narrowest condition. If the check for 10 degrees came first, -5 degrees would be called cold and never freezing.

## Combining conditions

"And" and "or" combine two conditions, and "not" turns one around. "And" and "or" stop as soon as the answer is known, which is called **short-circuit evaluation**. If the first half of an "and" is false, the second half never runs. That makes it safe to check that a value exists and use it in the same condition:

```in-language
combining
```

## What counts as true

Languages differ in what they accept as a condition. The difference shows when 0 is a real answer. A mail program shows the number of unread messages, or an explanation if it couldn't load that number. Today there are 0:

```in-language
truth
```

Say what you mean: if you want to know whether a value is there, ask exactly that.

## Choosing between several values

When you compare one value with a list of possibilities, a long chain of conditions hides that they're all about the same value. There's a clearer way to write that. This program looks up the opening hours of a library:

```in-language
choosing
```

## Loops

There are three situations, and each has its own loop:

- **You want every item of a collection.** Let the loop hand you the items one by one. Start with this one, because there's no counter that you could get wrong.
- **You need to count, or you need the index of an item.** Indexes start at 0, so the last one is one less than the length. Running one time too many or too few is known as an **off-by-one error**.
- **You can't know beforehand how often it will run.** Repeat while a condition holds. Something inside the loop has to bring the end closer, or it never stops.

This program goes through a list of trees in the first two ways. The third loop calculates how many days a stock of 20 lasts, if 6 are used every day:

```in-language
loops
```

Each run of a loop's body is called an **iteration**. `break` leaves the loop early, and `continue` skips to the next iteration.

## Changing a list while you loop over it

When you remove an item, all of the later ones move forward by one place, and the loop doesn't expect that. This program should remove every score below 5. It first tries to do that inside a loop, and then lets the language choose the items:

```in-language
removing
```

## Explain it

Answer out loud before you open the points: **why shouldn't you remove items from a list while you loop over it, and what do you do instead?**

```in-language
explaining
```

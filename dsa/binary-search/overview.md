> **Binary search** finds a value in a sorted list by looking at the middle item and throwing away the half that can't contain it, again and again, until the value is found or nothing is left.

It's how you'd look up a name in a printed phone book. It only works because the list is sorted. A million items take about 20 steps.

## When to reach for it

- The list is sorted and you'll search it more than once.
- You're asked for the first or last item that meets some condition.
- You're asked for the smallest number that works: the slowest speed that arrives on time, the smallest server that copes. If every larger number works too, you can search the numbers themselves, with no list at all.
- The question asks for O(log n).

## What matters most

- **You need a yes-or-no question whose answer changes once.** Being sorted is one way to get that. No, no, no, yes, yes: you're looking for the first yes.
- **Decide what `low` and `high` mean, and stick to it.** Most bugs come from mixing two styles. Either `high` is the last item that could be the answer, or it's one past it. The two builds use one style each.
- **Every step has to make the range smaller.** If `low` or `high` can stay where it was, the loop never ends. Try your code on two items, where this shows up first.
- **Say what you return when it isn't there.** The position where it would go is often more useful than -1.

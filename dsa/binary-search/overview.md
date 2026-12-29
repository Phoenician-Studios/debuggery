> **Binary search** is an algorithm that finds a value in a sorted list by comparing it with the middle item and ruling out the half that can't contain it, until the value is found or nothing is left.

It's how you'd look up a name in a printed phone book: open it in the middle, and continue in the half where the name must be. It takes only about 20 steps to search a million items, and it works because the list is sorted. In an unsorted list, the middle item tells you nothing about the others. The search also has to reach the middle in one step, which an array allows and a linked list doesn't.

## When to use it

- The list is sorted, and you'll search it more than once.
- You need the first or the last item that meets a condition.
- You need the smallest number that works, such as the slowest speed that still arrives on time. If every larger number works too, you can search the numbers themselves, without any list. That's known as binary search on the answer.
- An interview question asks for O(log n).

## What matters most

- **You need a yes-or-no question whose answer changes only once.** In a sorted list of ages, "is it at least 18?" gives you no, no, no, yes, yes, and you search for the first yes. Such a question is called monotonic. A sorted list is the most common way to get one, and it isn't the only one.
- **Decide what `low` and `high` mean, and keep to it.** Either `high` is the index of the last item that could be the answer, which makes the range closed, or it's the index after that one, which makes it half-open. Many bugs come from mixing the two. Each of the builds below uses one of them.
- **Every step has to make the range smaller.** If `low` and `high` can both stay where they were, the loop never ends. Test your code with two items, because that's where it shows.
- **Decide what to return when the value isn't there.** The index where it would go, called the insertion point, is often more useful than -1, because you can insert the value there.

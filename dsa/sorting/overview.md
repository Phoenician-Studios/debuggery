> A **sorting algorithm** is a method for putting the items of a list in order. When the items can come in any order, a method that works by comparing them can't do better than O(n log n) in the worst case.

You'll almost never write a sort at work, because the one in your language is better than yours. It's still worth building a few. They show how splitting a problem in half makes it cheap, interviewers ask about them, and the way they differ explains choices your language made for you.

## When to reach for it

- Sorting first often makes the real question easy. Duplicates end up next to each other, and so do ranges that overlap and values that are close.
- If you only need the smallest item, or the ten largest, you don't need a sort. One pass or a heap is cheaper.
- If the values are small whole numbers, like ages or ratings, count them.

## What matters most

- **Comparing can't beat O(n log n).** That's proven for any sort that only compares items. To go faster you need to know something about the values, as counting sort does.
- **Stable means equal items keep their order.** Sort by name, then sort by city with a stable sort, and each city's people are still in name order.
- **Quicksort is fast in practice, even with the worse worst case.** It works on items that sit close together in memory and doesn't copy them.
- **Short lists play by other rules.** Real sorts switch to insertion sort when a piece gets down to a few dozen items, because the simple loop wins there.
- **Your comparison has to be consistent.** If it says a comes before b, and b before a, the result is garbage or an error.

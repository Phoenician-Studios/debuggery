> A **sorting algorithm** is a method for putting the items of a list in order. When the items can come in any order, a method that works by comparing them, called a comparison sort, can't do better than O(n log n) in the worst case.

At work, you'll nearly always use the sort of your language, which has been tuned and tested for years. It's still worth writing a few yourself. They show how much you can save by splitting a problem in half, interviewers ask about them, and their differences explain why your language chose one and not another.

## When to sort

- Sorting first often makes the real question easy. Afterward, duplicates are next to each other, and so are ranges that overlap and values that are close.
- If you only need the smallest item or the ten largest, don't sort. A single pass or a [heap](/dsa/heap) is cheaper.
- If the values are small integers, such as ages or ratings, count them. The third build shows how.

## What matters most

- **A comparison sort can't be faster than O(n log n).** That's proven for every sort that only compares items: in the worst case, it needs on the order of n log n comparisons. To be faster, you have to know something about the values, as counting sort does.
- **A stable sort keeps equal items in their order.** If you sort people by name and then by city with a stable sort, the people of each city are still in the order of their names.
- **Quicksort is fast in practice, although its worst case is worse.** It sorts in place: it works on items that are next to each other in memory, and it doesn't copy them to another list.
- **For short lists, a simple loop is faster.** That's why the sorts in many standard libraries switch to insertion sort when a piece has only a few dozen items left.
- **Your comparison has to be consistent.** If it says that a comes before b, and also that b comes before a, you get a wrong order or an error.

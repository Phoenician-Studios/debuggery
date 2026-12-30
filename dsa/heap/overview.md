> A **heap** is a tree where every parent is smaller than its children, or equal to them, so the smallest item is always on top. That's a min-heap. In a max-heap it's the other way around, and the largest item is on top.

It promises nothing about siblings: the two children of a node can be in any order. Keeping that rule takes less work than sorting, and it's enough when the only question is "what's next?". That's why a heap is the usual way to build a priority queue, which returns the item with the highest priority first, for example for the patients in an emergency room, a list of timers, or the next town that a route planner visits.

## What matters most

- **A heap isn't sorted.** If you print the array inside one, it often looks nearly sorted, but only the first item is in a known place. To get the items in order, take them out one at a time.
- **To find the k largest items, use a min-heap of size k.** The smallest of the best k is on top, so you can compare each new item with it and replace it if the new one is larger. That takes O(n log k), and you never hold more than k items. If k is close to n, sorting is just as good.
- **Ties come out in any order.** If items with the same priority should leave in the order they arrived, store a counter with the priority and compare that second.
- **You can't change a priority in place.** The heap doesn't notice, so the item stays where it was. The usual fix is to add the item again with its new priority, and to skip the old one when it comes out, which is called lazy deletion.
- **Two heaps give you a running median.** Keep the smaller half of the numbers in a max-heap and the larger half in a min-heap. A new number goes into the smaller half if it isn't larger than the top there, and into the larger half otherwise. If one heap then has two numbers more than the other, move its top across. The median is the top of the heap that holds more numbers, or halfway between the two tops if both hold the same number.

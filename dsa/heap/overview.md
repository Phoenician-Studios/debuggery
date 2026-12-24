> A **heap** is a tree where every parent is smaller than its children, or equal to them, so the smallest item is always on top. That's a min-heap. A max-heap is the other way round, with the largest on top.

It makes no promise about the rest, and the two children of a node can be in any order. That's less work than sorting, and it's enough when the only question is "what's next?". A heap is the usual way to build a priority queue: a hospital waiting room, a list of timers, the next town to visit in a route planner.

## What matters most

- **It isn't sorted.** Printing the array inside a heap looks almost sorted, which fools people. Only the first item is in a known place. To get sorted order, take the items out one at a time.
- **For the k largest, use a min-heap of size k.** It sounds backwards. The smallest of your best k sits on top, ready to be replaced by something better. That's O(n log k), and you never hold more than k items. If k is close to n, sorting is just as good.
- **Ties come out in any order.** If items with the same priority should leave in the order they came, add a counter to the priority.
- **You can't change a priority in place.** The heap won't notice. The common fix is to add the item again with its new priority, and skip the old one when it comes out.
- **Two heaps give you a running median.** Keep the smaller half in a max-heap and the larger half in a min-heap. The middle is always on top of one of them.

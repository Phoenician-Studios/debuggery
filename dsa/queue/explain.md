## Explain it

Answer out loud before you open the points: **how do you build a queue from two stacks, and what does it cost?**

<details>
<summary>What a good answer covers</summary>

- New items go on one stack, and you take items from the other.
- When the second stack is empty, move everything from the first one to it. That reverses the order, so the oldest item is on top.
- Only do that when it's empty. Otherwise newer items end up on top of older ones and leave first.
- One take can be O(n). Each item is moved at most once, so the amortized cost is O(1).
- In production code, you'd use a deque or a circular buffer. Taking from the front of a plain array is O(n) each time.

</details>

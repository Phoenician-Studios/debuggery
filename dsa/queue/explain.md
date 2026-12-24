## Explain it

Answer out loud before you open the points: **how do you build a queue from two stacks, and what does it cost?**

<details>
<summary>What a good answer covers</summary>

- New items go on one stack. You take from the other.
- When the second is empty, pour everything from the first into it. That reverses the order, so the oldest item is on top.
- Only pour when it's empty. Otherwise newer items land on top of older ones and leave first.
- One take can be O(n). Each item is poured once at most, so the amortized cost is O(1).
- In real code you'd use a deque or a circular buffer. Taking from the front of a plain array is O(n) each time.

</details>

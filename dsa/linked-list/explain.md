## Explain it

Answer out loud before you open the points: **when would you choose a linked list over an array?**

<details>
<summary>What a good answer covers</summary>

- When you often remove or move nodes that you already hold, as in a cache that drops what was used longest ago. With links in both directions, that's O(1).
- Adding at either end is O(1) if you keep a link to the last node, and the list never has to be copied to a larger block.
- Reading by position is O(n), and so is getting to the place where you want to insert.
- Arrays are usually faster in practice. Each node is an object of its own, and following links through memory is slow.
- So use an array unless you have one of these reasons.

</details>

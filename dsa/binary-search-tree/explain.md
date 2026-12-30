## Explain it

Answer out loud before you open the points: **when would you choose a balanced search tree over a hash map?**

<details>
<summary>What a good answer covers</summary>

- When the order matters: the next larger value, everything between two values, or all of them sorted.
- Finding, adding and removing are O(log n), because each step goes one level down. A hash map does them in O(1) on average.
- That's only true while the tree is balanced. If you add sorted values to a plain tree, it becomes a list, and each of those operations is O(n).
- AVL trees and red-black trees use rotations to stay balanced.
- If you only look up exact keys, use the hash map.

</details>

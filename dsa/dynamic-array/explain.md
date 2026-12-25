## Explain it

Answer out loud before you open the points: **what does each operation on an array cost, and why is adding at the end cheap?**

<details>
<summary>What a good answer covers</summary>

- Reading by position is O(1). Every slot has the same size, so the computer calculates where the item is.
- Inserting or removing at the front or in the middle is O(n), because everything after it moves.
- Finding a value is O(n), unless the array is sorted.
- A dynamic array has spare slots, so most adds at the end only write to one of them. When there are none left, it copies everything to a larger block.
- Doubling the block makes those copies rare, so an add is O(1) amortized. The one add that copies is O(n).

</details>

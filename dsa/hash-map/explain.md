## Explain it

Answer out loud before you open the points: **how does a hash map find a value without searching, and when does it get slow?**

<details>
<summary>What a good answer covers</summary>

- A hash function calculates a number from the key, the hash, and the map uses it to select a slot in an array. That's O(1) on average.
- Two keys can get the same slot, which is called a collision. The map keeps a short list in each slot, or tries the next slot, and compares the keys themselves.
- It's O(n) when many keys end up in the same place, because of a poor hash or a map that's too full.
- To stay fast, it grows when the load factor passes a limit. That puts every entry in again, so this one add is O(n), but adds stay O(1) amortized.
- Equal keys need equal hashes, and a key mustn't change while it's in the map.
- It can't give you the keys in sorted order, or the ones between two values. A balanced search tree can.

</details>

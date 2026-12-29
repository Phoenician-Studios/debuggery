## Explain it

Answer out loud before you open the points: **adding to a dynamic array is O(1) amortized. How is that different from O(1) on average?**

<details>
<summary>What a good answer covers</summary>

- Amortized spreads the total cost of many operations over them. A thousand adds are cheap together, whatever the values are.
- Average is about all the inputs that could come. A lookup in a hash map is O(1) on average, and with unlucky keys it's O(n).
- So bad luck, or somebody who chooses the input, can break an average. Neither can break an amortized cost.
- With both, a single operation can still be slow. That matters when every request has to be fast.
- The worst case is the most that one operation can take. It's usually what people mean when they only say O(n).

</details>

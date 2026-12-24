## Explain it

Answer out loud before you open the points: **adding to a dynamic array is O(1) amortized. How is that different from O(1) on average?**

<details>
<summary>What a good answer covers</summary>

- Amortized spreads the total cost of many operations over them. A thousand adds together are cheap, whatever the values are.
- Average is over all the inputs that could come. A hash map lookup is O(1) on average, and with unlucky keys it's O(n).
- So bad luck, or someone who picks the input, can break an average. It can't break an amortized cost.
- With either one, a single operation can still be slow. That matters when every request has to be quick.
- The worst case is the most that one operation can take. It's what people mean when they only say O(n).

</details>

> **Time complexity** is how the number of steps an algorithm takes grows with the size of its input.

Most code has one of six. From cheapest to most expensive: O(1), O(log n), O(n), O(n log n), O(n²) and O(2ⁿ). Once you know which one your code has, you know roughly how large an input it can take.

## What matters most

- **Going down one group matters more than any tuning.** From O(n²) to O(n log n), a million items go from hours to well under a second.
- **The size of the input hints at the answer.** Up to about 20 items, trying every combination is fine. Up to a few thousand, O(n²) is fine. For a million, aim for O(n log n) or better. Many interview questions tell you the size, and this is why it's worth asking.
- **There are others.** Going through a grid is O(rows × columns). Trying every order of n things is O(n!), which is even worse than O(2ⁿ): 12 things have 479 million orders.
- **The input is rarely the size you tested with.** Ask what the largest customer has.

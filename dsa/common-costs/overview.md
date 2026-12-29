> The **time complexity** of an algorithm is how the number of steps it takes grows with the size of its input.

Nearly all the code you'll write has one of six time complexities. From the fastest to the slowest, they're O(1), O(log n), O(n), O(n log n), O(n²) and O(2ⁿ). When you know which one your code has, you know roughly how large its input can get before people start to wait.

## What matters most

- **A better complexity matters more than any tuning.** If you go from O(n²) to O(n log n), a million items take a few seconds at most instead of hours.
- **The size of the input tells you what you can afford.** For up to about 20 items, you can try every combination. For a few thousand, O(n²) is fine. For a million, look for O(n log n) or better. In an interview, ask for the size, because it tells you which kind of solution they expect.
- **Other complexities exist.** Going through a grid is O(rows × columns). Trying every order of n things, which is every permutation, is O(n!). That grows even faster than O(2ⁿ): 12 things have 479 million orders.
- **The input is rarely as small as the one you tested with.** Find out how much data your largest customer has.

## Explain it

Answer out loud before you open the points: **what does Big O tell you about an algorithm, and what does it leave out?**

<details>
<summary>What a good answer covers</summary>

- It tells you how the time or memory grows when the input grows. O(n) means that twice the input needs about twice the work.
- Say what n is. With two sizes, use two letters.
- Only the part that grows fastest counts, and constants are dropped: 3n + 10 is O(n).
- It's an upper bound, and people expect the tightest one: an algorithm that takes n steps is O(n), although O(n²) is also true.
- It doesn't tell you the seconds. O(1) can be slow, such as a network call, and for small inputs the constants can decide.
- Memory is counted in the same way.

</details>

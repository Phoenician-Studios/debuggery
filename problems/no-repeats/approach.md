Keep a window over the list that never holds a repeat. Each new song stretches the end. If the song is already inside, shrink from the front until it isn't.

It looks like a loop inside a loop, but every song enters the window once and leaves at most once, so the work grows in step with the list. Checking every possible stretch would grow with the square of it.

You can also store where each song was last played and jump the start straight there. If you do, never let the start move backwards: with `A B B A`, the second `A` points at a copy that already left the window.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **can the start of the window jump instead of moving step by step?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n) on average, where n is the number of songs. Each song enters the window once and leaves it at most once, although there's a loop inside a loop.
- **Space:** O(k), where k is the longest stretch without a repeat. The Set never holds more than the window. If no song repeats, that's O(n). The result is one number.
- **The follow-up:** Yes, if a Map remembers where each song was last played. The time is still O(n). The space grows to one entry for each different song, because songs that left the window stay in the Map.

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>

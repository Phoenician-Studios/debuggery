This problem is a version of **Longest Substring Without Repeating Characters**, a common interview question, with songs instead of characters.

The optimal solution uses the **sliding window** technique. A window is a contiguous range of elements in a sequence, such as an array, a string or a stream. It slides along the sequence as elements are added at the end and removed from the start. Its size can be fixed, or it can change, as it does here. In this solution, the window never contains the same song twice.

The algorithm goes through the list once. For each song, it does the following:

1. While the song is already in the window, remove the song at the start of the window and move the start forward by one.
2. Add the song to the end of the window.
3. If the window is now longer than the longest one so far, store its length.

A set stores the songs in the window, so checking whether a song is already in it takes O(1) time on average.

| Song  | Removed | Window              | Longest |
| ----- | ------- | ------------------- | ------- |
| Drift |         | Drift               | 1       |
| Ember |         | Drift, Ember        | 2       |
| Drift | Drift   | Ember, Drift        | 2       |
| Coast |         | Ember, Drift, Coast | 3       |

**Why it's faster than brute force:** The brute-force solution starts at every song and counts until one repeats. It goes over the same songs many times, which takes O(n²) time in the worst case. The sliding window adds each song once and removes it at most once, so it takes O(n) time on average, even though the code has a nested loop.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what changes if you store positions, so that the start can jump?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n) on average, where n is the number of songs. Each song enters the window once and leaves it at most once, although there's a loop inside a loop.
- **Space:** O(k), where k is the length of the longest stretch without a repeat, because the set never contains more than the window. If no song repeats, that's O(n). The result is one number.
- **The follow-up:** Store the last position of each song in a map, and move the start directly behind it. The time is still O(n), with one step for each song. The space grows to one entry for each different song, because songs that have left the window stay in the map. For the same reason, check that the start never moves backwards: in `A B B A`, the first `A` is no longer in the window when the second one comes.

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>

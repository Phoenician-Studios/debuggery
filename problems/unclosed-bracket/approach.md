Brackets close in the reverse of the order they opened, which is what a stack gives you: `push` each opener and `pop` when a closer arrives.

Keeping the pairs in one lookup means the loop doesn't care which bracket it's looking at, and supporting `<>` would be one more line of data. Storing the position beside each opener is what turns "is this valid?" into "where is it wrong?".

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **could you do it with less space if there were only one kind of bracket?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n), where n is the length of the text. Every character is looked at once, and each bracket is pushed and popped at most once.
- **Space:** O(n) at worst, when the text is nothing but openers. The result is one number.
- **The follow-up:** Yes, O(1). Count the open brackets, and remember where the count last left 0. That's the position to report if the count never gets back to 0.

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>

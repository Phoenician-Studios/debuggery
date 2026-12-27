This problem is a version of **Valid Parentheses**, a common interview question. In addition, it asks for the position of the bracket that doesn't match.

The optimal solution uses a **stack**. A stack is a collection where the last item added is the first one removed, known as LIFO (last in, first out). Adding an item is called pushing, and removing it is called popping. Brackets follow the same order, because the bracket that was opened last has to be closed first. In this solution, the stack contains the brackets that are still open, each with its position in the text.

The algorithm goes through the text once. For each character, it does the following:

1. If it's an opening bracket, push it onto the stack, together with its position.
2. If it's a closing bracket, pop the last opening bracket from the stack. If the stack was empty, or if the two brackets are of different kinds, return the position of the closing bracket.
3. Skip any other character.

After the last character, the brackets that are left on the stack were never closed. The one at the bottom was opened first, so the algorithm returns its position. If the stack is empty, every bracket has a match, and there's nothing to report.

This is what happens in `sum(a[1)`:

| Position | Character | Stack                                             |
| -------- | --------- | ------------------------------------------------- |
| 3        | `(`       | `(`                                               |
| 5        | `[`       | `(` `[`                                           |
| 7        | `)`       | `[` is popped and doesn't match, so 7 is returned |

**Why it's faster than brute force:** The brute-force solution searches the rest of the text for the partner of every opening bracket. If the brackets are deeply nested, that takes O(n²) time for n characters. With the stack, the only bracket that can match is always on top, so each character is processed once, which takes O(n) time.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **could you do it with less space if there were only one kind of bracket?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n), where n is the length of the text. Every character is looked at once, and each bracket is pushed and popped at most once.
- **Space:** O(n) at worst, when the text is nothing but opening brackets. The result is one number.
- **The follow-up:** Yes, O(1). Count the open brackets. A closing bracket is the problem if the count is already 0. Remember where the count last left 0, too, because that's the position to return if it never gets back to 0.

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>

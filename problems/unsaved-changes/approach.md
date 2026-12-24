Get the simple cases out of the way first. If the two are identical, nothing has changed. If one of them isn't an object, or they're different kinds of thing, something has. What's left is two lists, two dates or two plain objects.

Dates need their own line, because everything they know is hidden: `Object.keys(new Date())` is empty, so all dates look alike to code that goes by keys.

For the rest, take the keys of both sides and compare each value with the same function. A missing key reads as `undefined`, which is just what the brief wants. The one exception is a key such as `toString`, which every object inherits, so the solution asks `Object.hasOwn` first. Lists work too, since their keys are 0, 1, 2 and so on.

`JSON.stringify(a) !== JSON.stringify(b)` is the quick way, and it's wrong when the keys come in another order. That happens as soon as the server and the form build their objects differently. In a real project you'd use a library such as `fast-deep-equal`, or `isDeepStrictEqual` in Node. Interviewers ask you to write it because it shows how you think about edge cases.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what happens if an object contains itself?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n), where n is the number of values in both objects together. Each pair is compared once, and it stops at the first difference.
- **Space:** O(n) at worst, for the sets of keys and the calls that are still open. How many are open depends on how deep the objects are nested. The result is only true or false.
- **The follow-up:** The function would call itself forever and overflow the stack. Remember the pairs you're already comparing, and don't go into them again. Form data that came as JSON can't contain itself, so this solution leaves it out.

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>

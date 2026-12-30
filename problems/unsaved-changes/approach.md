This problem is a version of **JSON Deep Equal**, a common interview question, with dates added.

The optimal solution uses **recursion** to check for **deep equality**. Two values are deeply equal if their contents are the same, nested ones included, whether or not they're the same object. Recursion is a technique in which a function calls itself to solve a smaller part of the same problem. In this solution, the smaller parts are the values inside an object or a list.

To compare two values, the function does the following:

1. If the values are identical, such as two equal strings or two references to the same object, nothing has changed.
2. If at least one of them isn't an object, they're different.
3. If both are dates, compare the moments that they stand for. If only one is a date, they're different.
4. If only one of them is a list, they're different.
5. Otherwise, collect the keys of both, and compare the two values for each key with these same steps. If any two are different, something has changed.

Lists don't need a step of their own, because their keys are the indexes 0, 1, 2 and so on. That's also why the order matters in a list and not in an object. Step 5 needs the keys of both objects, because each of them can have a key that's missing in the other. The value for a missing key is `undefined`, so it's the same as a key that's set to `undefined`. The solution first asks `Object.hasOwn` whether the object itself has the key, because every object also inherits some properties, such as `toString`.

This is how the second example is compared:

| Key           | Saved   | Current     | Result            |
| ------------- | ------- | ----------- | ----------------- |
| `name`        | `'Zoe'` | `'Zoe'`     | the same          |
| `tags`        | `['a']` | `[]`        | compare the lists |
| `0` in `tags` | `'a'`   | `undefined` | different         |

Comparing the results of `JSON.stringify` is shorter, but it isn't correct. The resulting string depends on the order of the keys, so the two objects in the first example would count as different.

**Why it's optimal:** If nothing has changed, every solution has to look at all n values to know that. This one compares each pair of values once and stops at the first difference, so it takes O(n) time.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what happens if an object contains itself?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n), where n is the number of values in both objects together. Each pair is compared once, and it stops at the first difference.
- **Space:** O(n) at worst, for the sets of keys and the calls that are still open. How many are open depends on how deep the objects are nested. The result is only true or false.
- **The follow-up:** The function would keep calling itself until the call stack overflows. Remember the pairs you're already comparing, and don't go into them again. Form data that came as JSON can't contain itself, so this solution leaves it out.

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>

Go through the changes one key at a time. If both sides hold a group, merge the two groups with the same function. Otherwise the change wins.

`structuredClone` makes a deep copy, so the result shares nothing with the defaults or the changes. Spreading with `...` copies only the top level, and the groups inside would still be the same objects.

The `__proto__` rule matters more than it looks. `JSON.parse` creates a normal key with that name, but `merged['__proto__'] = change` sets the object's prototype. In a version that writes into nested groups directly, it can even add settings to every object in the program. That's called prototype pollution, and it has caused real security holes in widely used merge libraries. Skipping the key at every level closes it.

Every group in the changes goes through `mergeSettings`, even when the defaults have nothing under that key. That way the check covers the groups inside it too.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **how could you avoid copying the same groups more than once?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n × d) at worst, where n is the number of values in both objects and d is how deep the groups are nested. The defaults are copied at the start, and a group inside them is copied again on each level the changes go down.
- **Space:** O(n × d) at worst too. While the deepest group is merged, every level above it still holds its own copy of that group. The result alone, which is a full copy, is O(n).
- **The follow-up:** Copy the defaults once at the top. Then let an inner function write into that copy as it goes down. That makes both the time and the space O(n).

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>

The solution is **recursive**, which means that the function calls itself to solve a smaller part of the same problem. In this solution, the smaller part is a group inside the settings, which is merged in the same way as the settings as a whole. This is called a **deep merge**. A shallow merge only looks at the top level, so in the example it would replace the whole `editor` group, and `wrap` would be lost.

The algorithm works as follows:

1. Create a deep copy of the defaults. A **deep copy** shares nothing with the original, while a **shallow copy** copies only the top level and shares everything below it.
2. For each key in the changes, look at the new value.
3. If the new value is a group, and the copy has a group for this key too, merge the two by calling the function again.
4. Otherwise, replace the value in the copy with a deep copy of the new one. This includes lists and `null`.

The copies have to be deep, because the result can't share any groups or lists with the inputs. Otherwise, editing the result later would also change the defaults.

| Key                    | New value | Result               |
| ---------------------- | --------- | -------------------- |
| `theme`                | none      | stays `'light'`      |
| `editor`               | a group   | merge the two groups |
| `fontSize` in `editor` | 18        | becomes 18           |
| `wrap` in `editor`     | none      | stays `true`         |

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **how could you avoid copying the same groups more than once?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n × d) at worst, where n is the number of values in both objects and d is how deep the groups are nested. The defaults are copied at the start, and a group inside them is copied again on each level the changes go down.
- **Space:** O(n × d) at worst too. While the deepest group is merged, every level above it still holds its own copy of that group. The result alone, which is a full copy, is O(n).
- **The follow-up:** Copy the defaults once at the top. Then let an inner function write into that copy as it goes down. That makes both the time and the space O(n).

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>

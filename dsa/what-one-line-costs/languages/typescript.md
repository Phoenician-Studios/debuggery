| Operation                                          | Cost                  |
| -------------------------------------------------- | --------------------- |
| `items[i]`, `items.length`, `items.at(-1)`         | O(1)                  |
| `push`, `pop`                                      | O(1), amortized       |
| `shift`, `unshift`, `splice`                       | O(n)                  |
| `includes`, `indexOf`, `find`, `some`              | O(n)                  |
| `slice`, `concat`, `[...items]`, `map`, `filter`   | O(n)                  |
| `sort`, `toSorted`                                 | O(n log n)            |
| `map.get`, `map.set`, `set.has`, `set.add`         | O(1) on average       |
| `Object.keys`, `structuredClone`, `JSON.stringify` | O(size of the object) |

`+=` on a string is usually fine in a loop. JavaScript engines keep the pieces in a tree called a rope, and only copy them into one string when something needs its characters.

`shift` is fast on a short array and slow on a long one, so you may not notice the problem until there's a lot of data.

The most common improvement is to replace a list that you search with a `Set`. Finding the names that two lists share takes O(n × m) with `filter` and `includes`. With a `Set`, it takes O(n + m):

```ts
const invited = ['ana', 'bo', 'cy', 'di'];
const arrived = ['cy', 'eve', 'ana'];

const known = new Set(invited);
console.log(
  'Invited and arrived:',
  arrived.filter((name) => known.has(name)),
);
```

```output
Invited and arrived: [ 'cy', 'ana' ]
```

Create the `Set` before the `filter`. Inside the callback, it would be created again for every name. If both lists are sets already, `known.intersection(others)` does the same.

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

`+=` on text is the friendly exception. Engines remember the pieces and only join them when they have to, so building text in a loop is usually fine.

`shift` on a short array is fast too. It only hurts when the array is long, and that makes it easy to miss.

Finding what two lists share is the textbook case. `filter` with `includes` is O(n × m). With a `Set` it's O(n + m). When both lists are sets already, `known.intersection(others)` does the same.

```ts
const invited = ['ana', 'bo', 'cy', 'di'];
const arrived = ['cy', 'eve', 'ana'];

const known = new Set(invited);
console.log(arrived.filter((name) => known.has(name)));
```

```output
[ 'cy', 'ana' ]
```

`new Set(invited)` goes above the `filter`. Inside the callback it would be built again for every name.

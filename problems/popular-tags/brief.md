A blog's sidebar shows its most used tags. Write `popularTags`, which takes the tags of every post in one flat list and returns the `limit` most common, most used first.

- When two tags are used equally often, put them in alphabetical order.
- If there are fewer tags than `limit`, return them all.
- Readers type the tags themselves, so a tag can be any string. Count them as they're written: `CSS` and `css` are two tags.

```ts
popularTags(['css', 'node', 'css', 'git'], 2); // ['css', 'git']
```

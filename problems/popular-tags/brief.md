The sidebar of a blog shows the tags that its posts use most. Implement `popularTags`, which finds them.

- **Input:** `tags`, a list with the tags of all posts, and `limit`, the most tags to return.
- **Output:** the most common tags without repeats, the most used one first. If there are fewer than `limit`, return all of them.
- Tags that are used equally often are in alphabetical order.
- People type the tags in themselves, so a tag can be any string. `CSS` and `css` are two different tags. If two tags only differ in capital letters and are used equally often, either one can come first.

```ts
popularTags(['css', 'node', 'css', 'git'], 2); // ['css', 'git']
```

`css` is used twice. `git` and `node` are both used once, and `git` comes first in the alphabet.

**Constraints:** There are up to 1,000 tags, and `limit` is at least 1.

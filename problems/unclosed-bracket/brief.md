A formula editor needs to underline the bracket that breaks a formula. Write `findBadBracket`, which returns the position of the problem, or `null` when every bracket matches.

Read from left to right:

- If a closing bracket doesn't match the most recent open one, or nothing is open, return the position of that closing bracket.
- If the text ends with brackets still open, return the position of the earliest one.

The brackets are `()`, `[]` and `{}`. Ignore every other character.

```ts
findBadBracket('sum(a[1])'); // null
findBadBracket('sum(a[1)'); // 7, the ) arrives while [ is still open
findBadBracket('max(a, b'); // 3, the ( is never closed
```

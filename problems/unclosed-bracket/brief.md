A formula editor underlines the bracket that breaks a formula. Implement `findBadBracket`, which finds that bracket.

- **Input:** `text`, the formula. The brackets are `()`, `[]` and `{}`, and every other character can be ignored.
- **Output:** the position of the first problem from the left, starting at 0, or `null` if every bracket matches.
- A closing bracket is a problem if it doesn't match the most recent open one, or if nothing is open.
- If the text ends with brackets that are still open, return the position of the earliest one.

```ts
findBadBracket('sum(a[1])'); // null
findBadBracket('sum(a[1)'); // 7, the ) arrives while [ is still open
findBadBracket('max(a, b'); // 3, the ( is never closed
```

**Constraints:** The text has up to 10,000 characters.

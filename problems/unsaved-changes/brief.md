Before somebody leaves an edit page, the app asks "Save your changes?", but only if there are any. Implement `hasChanged`, which compares the saved data with what's in the form now.

- **Input:** `saved` and `current`. Both can be a string, a number, a boolean, `null`, a date, a list or an object, and lists and objects can hold any of these.
- **Output:** `true` if the two are different, and `false` if they aren't.
- The order of the keys in an object doesn't matter. The order of a list does.
- A key that's set to `undefined` is the same as a missing key.
- Two dates are the same if they stand for the same moment.

```ts
hasChanged({ name: 'Zoe', tags: ['a'] }, { tags: ['a'], name: 'Zoe' }); // false
hasChanged({ name: 'Zoe', tags: ['a'] }, { name: 'Zoe', tags: [] }); // true
```

**Constraints:** The data is nested up to 100 levels deep, and no object contains itself.

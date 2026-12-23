Before someone leaves an edit page, the app wants to know whether to ask "Save your changes?" Write `hasChanged`, which compares what was saved with what's in the form now.

- The values are text, numbers, booleans, `null`, dates, lists and objects, inside each other in any way.
- The order of an object's keys doesn't matter. The order of a list does.
- A key that's set to `undefined` counts as not being there.
- Two dates are the same when they stand for the same moment.

```ts
hasChanged({ name: 'Zoe', tags: ['a'] }, { tags: ['a'], name: 'Zoe' }); // false
hasChanged({ name: 'Zoe', tags: ['a'] }, { name: 'Zoe', tags: [] }); // true
```

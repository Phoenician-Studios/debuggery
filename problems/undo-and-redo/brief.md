A text editor lets people undo their changes and redo them. Implement `createHistory`, which takes the `first` state and returns an object with four methods.

- `current()` returns the current state.
- `change(state)` replaces the current state with a new one. Whatever was undone before can't be redone anymore.
- `undo()` goes back one change.
- `redo()` goes forward again by one change that was undone.

`undo` and `redo` do nothing when there's nothing to undo or redo. The history only keeps the last `limit` changes, so `undo` can't go back further than that.

```ts
const history = createHistory('', 100);
history.change('H');
history.change('Hi');
history.undo();
history.current(); // 'H'
history.redo();
history.current(); // 'Hi'
```

**Constraints:** `limit` is 1 to 1,000. A state can be any value, including an empty string and 0.

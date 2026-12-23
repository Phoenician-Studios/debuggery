A text editor needs undo and redo. Write `createHistory`, which starts with a first state and keeps track of the changes.

- `undo` goes back one step, and `redo` goes forward again.
- When there's nothing to undo or redo, they do nothing.
- A new change after an undo throws away what could have been redone.
- Keep at most `limit` steps to undo. When there are more, forget the oldest.

```ts
const history = createHistory('', 100);
history.change('H');
history.change('Hi');
history.undo();
history.current(); // 'H'
```

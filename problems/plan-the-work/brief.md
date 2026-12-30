When you move to a new home, some tasks have to wait for others: you can't load the van before the boxes are packed. Implement `planOrder`, which finds an order that works.

- **Input:** `tasks`, each with a `name` and `after`, the names of the tasks that have to be done first.
- **Output:** the names of all tasks, each one after everything that it waits for. If several orders work, you can return any of them.
- If tasks wait for each other in a circle, no order works. Throw an error.
- If a task waits for something that isn't in the list, throw an error with the missing name in its message.

```ts
planOrder([
  { name: 'load van', after: ['pack boxes', 'rent van'] },
  { name: 'pack boxes', after: ['buy tape'] },
  { name: 'rent van', after: [] },
  { name: 'buy tape', after: [] },
]);
// ['buy tape', 'pack boxes', 'rent van', 'load van'], or another order that works
```

**Constraints:** There are up to 1,000 tasks, and every name is different.

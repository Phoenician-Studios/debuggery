You're planning a house move. Some tasks can't start until others are done: you can't load the van before the boxes are packed. Write `planOrder`, which returns the task names in an order that works.

- Every task comes after all the tasks it waits for. If several orders work, any of them is fine.
- If some tasks wait for each other in a circle, no order works. Throw an error.
- If a task waits for something that isn't on the list, throw an error that includes the missing name.

```ts
planOrder([
  { name: 'load van', after: ['pack boxes', 'rent van'] },
  { name: 'pack boxes', after: ['buy tape'] },
  { name: 'rent van', after: [] },
  { name: 'buy tape', after: [] },
]);
// ['buy tape', 'pack boxes', 'rent van', 'load van'], or another order that works
```

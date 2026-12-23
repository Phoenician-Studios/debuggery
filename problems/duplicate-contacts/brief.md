Someone merged three address books and now half the contacts appear twice. Write `withoutDuplicates`, which keeps the first contact for each email address and drops the rest.

- Two addresses are the same if they differ only in capital letters or in spaces around them.
- Keep the contacts in their original order, exactly as they were entered.

```ts
withoutDuplicates([
  { name: 'Ana', email: 'ana@example.com' },
  { name: 'Ana M.', email: 'Ana@Example.com ' },
]); // [{ name: 'Ana', email: 'ana@example.com' }]
```

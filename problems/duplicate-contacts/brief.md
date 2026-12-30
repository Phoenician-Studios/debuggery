Somebody merged three address books, and now half of the contacts appear twice. Implement `withoutDuplicates`, which keeps the first contact for each email address and leaves out the others.

- **Input:** `contacts`, each with a `name` and an `email`.
- **Output:** the contacts that are left, in their original order and exactly as they were entered.
- Two email addresses are the same if they only differ in capital letters, or in spaces before or after them.

```ts
withoutDuplicates([
  { name: 'Ana', email: 'ana@example.com' },
  { name: 'Ana M.', email: 'Ana@Example.com ' },
]); // [{ name: 'Ana', email: 'ana@example.com' }]
```

**Constraints:** There are up to 1,000 contacts.

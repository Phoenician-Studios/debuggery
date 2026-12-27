A report gets its data as one long list with an entry for every sale. The table on the page needs a row for each product and a column for each month. Implement `salesTable`, which turns the list into that table.

- **Input:** `sales`, each with a `product`, a `month` such as `2027-01`, and an amount in `cents`.
- **Output:** an object with `months` and `rows`.
- `months` holds every month with at least one sale, the earliest first.
- `rows` has one entry for each product, in the order the products first appear. Its `amounts` has a number for each of the `months`: the sum of the product's sales in that month, or 0 if there were none.

```ts
salesTable([
  { product: 'Lamp', month: '2027-02', cents: 4000 },
  { product: 'Rug', month: '2027-01', cents: 9000 },
]);
// {
//   months: ['2027-01', '2027-02'],
//   rows: [
//     { product: 'Lamp', amounts: [0, 4000] },
//     { product: 'Rug', amounts: [9000, 0] },
//   ],
// }
```

**Constraints:** There are up to 10,000 sales. The name of a product can be any string.

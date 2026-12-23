A report page gets its data as one long list, with a line for every sale. The table on the screen needs a row for each product and a column for each month. Write `salesTable`, which turns one into the other.

- `months` holds every month that has at least one sale, earliest first.
- There's one row for each product, in the order in which the products first appear.
- `amounts` has one number for each of the `months`, with 0 where the product sold nothing.
- A product can have several sales in one month. Add them up.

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

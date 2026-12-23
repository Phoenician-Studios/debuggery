A shop gives out vouchers in a few fixed values, and customers can have as many of each as they like. Write `fewestVouchers`, which says how many are needed to pay an amount exactly.

- Return the smallest possible number of vouchers.
- Return `undefined` when the amount can't be paid exactly.
- Paying 0 takes 0 vouchers.
- Values and amounts are whole numbers, and every value is more than 0. Amounts go up to 10,000.

```ts
fewestVouchers([5, 10, 20], 45); // 3: two of 20 and one of 5
fewestVouchers([5, 10], 12); // undefined
```

A shop sells vouchers with a few fixed values, and customers can use as many of each as they like. Implement `fewestVouchers`, which finds out how many vouchers it takes to pay an amount exactly.

- **Input:** `values`, the values of the vouchers, and `amount`, the amount to pay.
- **Output:** the smallest possible number of vouchers, or `undefined` if the amount can't be paid exactly. It takes 0 vouchers to pay 0.

```ts
fewestVouchers([5, 10, 20], 45); // 3: two of 20 and one of 5
fewestVouchers([5, 10], 12); // undefined
```

**Constraints:** `amount` is 0 to 10,000. There are up to 100 values, and each of them is a whole number of at least 1. They can be in any order.

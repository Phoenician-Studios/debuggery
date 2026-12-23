A shop's payment provider sends a list of events, and each kind of event carries different fields. Write `totalPayments`, which adds up what happened.

- `received` is the sum of the successful charges, in cents.
- `refunded` is the sum of the refunds, in cents. A refund can be smaller than the charge it belongs to.
- `failed` counts the charges that failed. No money moved, so leave their amounts out.

```ts
totalPayments([
  { type: 'charge', id: 'ch_1', amountCents: 4000 },
  { type: 'refund', chargeId: 'ch_1', amountCents: 1500 },
]); // { received: 4000, refunded: 1500, failed: 0 }
```

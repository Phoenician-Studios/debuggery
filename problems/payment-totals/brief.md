A shop's payment provider sends an event for every charge, every refund and every charge that failed. Implement `totalPayments`, which adds them up for a report.

- **Input:** `events`, each with a `type` of `charge`, `refund` or `failure`. The types in the starter code show which other fields each one has. Amounts are in cents.
- **Output:** an object with `received`, `refunded` and `failed`.
- `received` is the sum of the charges.
- `refunded` is the sum of the refunds. A refund can be smaller than the charge that it belongs to.
- `failed` is the number of failures. No money moved, so their amounts don't count.

```ts
totalPayments([
  { type: 'charge', id: 'ch_1', amountCents: 4000 },
  { type: 'refund', chargeId: 'ch_1', amountCents: 1500 },
]); // { received: 4000, refunded: 1500, failed: 0 }
```

**Constraints:** There are up to 10,000 events.

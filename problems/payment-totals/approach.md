`PaymentEvent` is a discriminated union: every member has a `type`, and its value tells TypeScript which other fields exist. Inside `case 'failure'`, reading `event.chargeId` is a compile error, which is exactly the help you want.

The `never` line in `default` is for the future. Today the three cases cover everything, so the event there has no possible type left. The day someone adds `'dispute'` to the union, that line stops compiling and points at the code that needs a decision.

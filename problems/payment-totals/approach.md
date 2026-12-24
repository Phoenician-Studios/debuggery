`PaymentEvent` is a discriminated union: every member has a `type`, and its value tells TypeScript which other fields exist. Inside `case 'failure'`, reading `event.chargeId` is a compile error, which is exactly the help you want.

The `never` line in `default` is for the future. Today the three cases cover everything, so the event there has no possible type left. The day someone adds `'dispute'` to the union, that line stops compiling and points at the code that needs a decision.

### A follow-up question

Answer out loud before you open the points: **the provider sends the same event twice. What does your function return, and where would you fix it?**

<details>
<summary>What a good answer covers</summary>

- **What it returns:** Totals that are too high, because it adds every event it gets. That will happen, since most providers promise to deliver each event **at least once**, not exactly once.
- **Where to fix it:** Before this function, where the events come in. Save the id of each event under a unique constraint in the database, and skip one that's already there. A `Set` in memory forgets everything at the next restart.
- **Which id:** The event's own. These events only name the charge, and that isn't enough: two refunds of $5 for one charge can be a repeat, or two real refunds.
- **What already works:** The order. A refund that arrives before its charge gives the same totals in the end.

</details>

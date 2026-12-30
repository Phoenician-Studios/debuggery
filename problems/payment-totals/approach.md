The function has to guarantee that every event is added to the right total, and that an event of an unknown type is never ignored.

The solution decides by the type of each event what to add, and it uses an **exhaustiveness check**. Such a check verifies, before the program runs, that the code handles every possible case. In this solution, the cases are the types of events.

The algorithm goes through the events once. For each event, it does the following:

1. For a charge, add its amount to `received`.
2. For a refund, add its amount to `refunded`.
3. For a failure, add 1 to `failed`, because no money moved.
4. For any other type, throw an error.

Step 4 matters when somebody adds a new type of event, such as a dispute. The exhaustiveness check then reports that this function doesn't handle it. If such an event arrives anyway, the function throws an error, and doesn't return totals that are wrong.

| Event          | received | refunded | failed |
| -------------- | -------- | -------- | ------ |
| charge of 4000 | 4000     | 0        | 0      |
| refund of 1500 | 4000     | 1500     | 0      |

**Why it's optimal:** Every event can change a total, so every solution has to look at all n of them. This one looks at each event once, which takes O(n) time, and only stores three numbers.

### A follow-up question

Answer out loud before you open the points: **the provider sends the same event twice. What does your function return, and where would you fix it?**

<details>
<summary>What a good answer covers</summary>

- **What it returns:** Totals that are too high, because it adds every event it gets. That will happen: a provider that doesn't hear back in time sends the event again. This is called **at-least-once delivery**.
- **Where to fix it:** Before this function, where the events come in. Save the id of each event under a unique constraint in the database, and skip one that's already there. Save it **in the same transaction** as whatever the event changes. Otherwise a crash between the two leaves the id saved and the payment lost, because the repeat is skipped. A set in memory forgets everything at the next restart.
- **Which id:** The event's own. These events only name the charge, and that isn't enough: two refunds of $5 for one charge can be a repeat, or two real refunds.
- **What already works:** The order. A refund that arrives before its charge gives the same totals in the end.

</details>

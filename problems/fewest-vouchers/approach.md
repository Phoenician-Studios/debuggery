This problem is a version of **Coin Change**, a common interview question, with vouchers instead of coins.

The standard solution uses **dynamic programming**. This [method](/dsa/dynamic-programming) solves a problem by combining the answers to smaller versions of it, and stores each answer because the same smaller versions come up again and again. In this solution, the smaller versions are the smaller amounts.

If the last voucher has the value v, the rest of the amount has to be paid with as few vouchers as possible. So the answer for an amount is 1 plus the smallest answer for the amount minus v, where v is any of the voucher values.

The algorithm works as follows:

1. Create a table with the answer for each amount, and store 0 for the amount 0.
2. Go through the amounts from 1 up to the full amount. For each voucher that isn't larger than the amount, look up the answer for the rest and add 1.
3. Store the smallest of these numbers. If the amount can't be paid, store infinity.
4. Return the answer for the full amount. If it's infinity, the amount can't be paid.

For the vouchers 5, 10 and 20, these are the amounts up to 45 that can be paid:

| Amount | Fewest vouchers | Last voucher |
| ------ | --------------- | ------------ |
| 0      | 0               |              |
| 5      | 1               | 5            |
| 10     | 1               | 10           |
| 15     | 2               | 5 or 10      |
| 20     | 1               | 20           |
| 25     | 2               | 5 or 20      |
| 30     | 2               | 10 or 20     |
| 35     | 3               | 5, 10 or 20  |
| 40     | 2               | 20           |
| 45     | 3               | 5 or 20      |

A **greedy** algorithm always takes what looks best at the moment, which here is the largest voucher that fits. That works for these values, but not for all of them. With vouchers of 1, 3 and 4, it pays an amount of 6 with 4, 1 and 1, although two vouchers of 3 are enough.

**Why it's faster than brute force:** The brute-force solution tries every combination of vouchers, and their number grows exponentially with the amount. Dynamic programming calculates the answer for each amount only once. With v voucher values and an amount of a, that takes O(a × v) time.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **do you need to keep every answer?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(a × v), where a is the amount and v is how many voucher values there are. For each amount up to a, it tries each voucher once. Without storing the answers, the time would be exponential.
- **Space:** O(a + v). The table takes O(a). The solution also creates a list with an answer for each of the v vouchers at every step. Keeping only the smallest one so far would make that list unnecessary. The result is one number.
- **The follow-up:** No. A step only looks back as far as the largest voucher, so that many answers are enough. If you also want to know which vouchers to use, keep one choice for each amount, and that takes O(a) space again.

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>

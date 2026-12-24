Taking the biggest that fits works for the coins in your pocket, because those values were chosen so that it does. With 1, 30 and 40 it pays 60 as 40 and twenty ones. Two of 30 is better.

So look at every choice for the last voucher. If it's worth 30, the rest costs whatever the best answer for `amount - 30` is. Take the best of those and add one. Written as a function that calls itself, this works out the same small amounts over and over, and gets hopelessly slow. Working up from 0 and keeping each answer in a list takes one step per amount and voucher.

This is called dynamic programming: solve the small ones, remember them, and build the big one from them. It's worth a try whenever a question contains smaller copies of itself and the copies overlap.

`Infinity` is a handy way to say "can't be done". It loses every comparison, and `Infinity + 1` is still `Infinity`. Just don't let it out of the function.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **do you need to keep every answer?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(a × v), where a is the amount and v is how many voucher values there are. For each amount up to a, it tries each voucher once. Without storing the answers, the time would be exponential.
- **Space:** O(a + v). The list of answers takes a, and `options` holds v numbers for a moment on every step. Keeping only the smallest one so far would do without the second list. The result is one number.
- **The follow-up:** No. A step only looks back as far as the largest voucher, so that many answers are enough. If you also want to know which vouchers to use, keep one choice for each amount, and that takes O(a) space again.

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>

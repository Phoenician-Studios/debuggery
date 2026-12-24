Each request depends on the answer to the one before, so this is a loop with `await` in it. `Promise.all` can't help, because you don't know the second cursor until the first page arrives.

Keep the items before checking whether to stop, or the last page goes missing. And compare the cursor with `null` directly. A check for truthiness would treat a cursor of 0 as the end, and you'd get a shorter list with no error to explain it.

The page limit is there because the end of this loop is decided by someone else's server.

### A follow-up question

Answer out loud before you open the points: **what can go wrong if somebody adds or deletes an order while you're fetching the pages?**

<details>
<summary>What a good answer covers</summary>

- **If the cursor is a position,** such as "start at item 100", everything moves. A new order at the front pushes one you already have onto the next page, so you get it twice. A deleted one pulls the rest forward, and you miss one.
- **If the cursor names the last item you got,** such as "after order 7312", the others can come and go without moving anything. That's **keyset pagination**. It needs an order that never changes and has no ties, such as the date and then the id.
- **What neither gives you:** One moment in time. An order that changes after you fetched its page stays old in your list, and a new one that belongs on a page you already have is missing. Neither causes an error.
- **With very many items:** Don't collect them. An async generator can hand over one page at a time, so only that page is in memory.

</details>

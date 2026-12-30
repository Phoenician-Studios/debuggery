The function has to guarantee that the result contains the items of every page in the right order, and that it throws an error when it can't return all of them.

The API uses **cursor-based pagination**. With this kind of pagination, the server returns a marker with each page, called a cursor, and the client sends it back to get the next page. A cursor is only known once the page before it has arrived, so the pages have to be requested one after the other, and not at the same time.

The algorithm works as follows:

1. Request the first page, which doesn't need a cursor, and wait for the response.
2. Add the items of the page to the result.
3. If the page has no next cursor, it was the last one, so return the result.
4. If the maximum number of pages has been requested, there are more pages than expected, so throw an error.
5. Otherwise, request the page at the next cursor, wait for the response, and continue with step 2.

The items are added before the check in step 3, because the last page has items too. The check itself is only for a missing cursor. A cursor of 0 is valid and leads to another page.

| Cursor | Items | Next cursor | Result  |
| ------ | ----- | ----------- | ------- |
| none   | a, b  | 1           | a, b    |
| 1      | c     | none        | a, b, c |

### A follow-up question

Answer out loud before you open the points: **what can go wrong if somebody adds or deletes an item while you're fetching the pages?**

<details>
<summary>What a good answer covers</summary>

- **If the cursor is a position,** such as "start at item 100", everything moves. A new item at the front pushes one you already have onto the next page, so you get it twice. A deleted one pulls the rest forward, and you miss one.
- **If the cursor names the last item you got,** such as "after item 7312", the others can come and go without moving anything. That's **keyset pagination**. It needs a sort order that never changes and has no ties, such as the date and then the id.
- **What neither gives you:** A snapshot of one moment. An item that changes after you fetched its page stays old in your list, and a new one that belongs on a page you already have is missing. Neither causes an error.
- **With very many items:** Don't collect them. An async generator can hand over one page at a time, so only that page is in memory.

</details>

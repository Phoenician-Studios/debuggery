The timer lives in a closure, outside the function you return, so each call can cancel the one before it. Then the logic is two lines: clear, and set again. `clearTimeout(undefined)` is allowed, so the first call needs no special case.

Interviewers often ask how this differs from throttling. Debouncing waits for quiet, which suits a search box. Throttling runs at a steady rate while the calls keep coming, which suits scrolling.

`cancel` matters in a real app: when someone leaves the page, a search that's still waiting shouldn't run.

### A follow-up question

Answer out loud before you open the points: **the search box is debounced, and sometimes it still shows results for an older text. Why?**

<details>
<summary>What a good answer covers</summary>

- **Why:** Debouncing decides when a request starts. It says nothing about the order in which answers arrive. If the request for "de" takes longer than the one for "debug", its answer comes last and replaces the right one. That's a **race condition**.
- **Fix it by canceling:** Give each request an `AbortSignal`, and abort the old one when a new one starts. An aborted `fetch` rejects with an `AbortError`. Ignore that one, or the person sees an error message.
- **Or by checking:** Remember which text was searched for last, and ignore an answer for any other. This also works when the request can't be canceled.
- **How long to wait:** A shorter wait feels quicker and sends more requests. Around 300 ms is common. Try it on a slow connection before you decide.

</details>

This problem is a version of **Debounce**, a common interview question.

The returned function has to guarantee that `run` is only called once `waitMs` milliseconds have passed without another call, and that it gets the arguments of the most recent call.

This is called **debouncing**, a technique that waits until the calls have stopped for a given time, and then runs the function once. The solution uses a timer for the wait, and keeps it in a **closure**. A closure is a function together with the variables of the scope it was created in. In this solution, the variable for the timer belongs to `debounce`, and the returned function can still read and change it.

On every call, the returned function does the following:

1. Cancel the timer that the previous call started. If there's none, or if it has already expired, this does nothing.
2. Start a new timer for `waitMs` milliseconds, and store it. When it expires, it calls `run` with the arguments of this call.

`cancel` only does the first step. The variable has to be outside the returned function, because each call needs the timer of the call before it. Every call to `debounce` creates a new variable, so functions that are wrapped separately don't affect each other.

If the second call in the example comes after 100 ms, this is what happens:

| Time   | Event             | Timer                                                |
| ------ | ----------------- | ---------------------------------------------------- |
| 0 ms   | `search('de')`    | expires at 300 ms                                    |
| 100 ms | `search('debug')` | the first is canceled, the new one expires at 400 ms |
| 400 ms | the timer expires | `fetchResults` is called with `'debug'`              |

**How it differs from throttling:** **Throttling** is a technique that makes sure that a function runs at most once in a given time, however often it's called. A throttled function keeps running while the calls continue, which suits scrolling. A debounced one waits until they stop, which suits a search box.

### A follow-up question

Answer out loud before you open the points: **the search box is debounced, and sometimes it still shows results for an older search. Why?**

<details>
<summary>What a good answer covers</summary>

- **Why:** Debouncing decides when a request starts. It says nothing about the order in which responses arrive. If the request for "de" takes longer than the one for "debug", its response arrives last and replaces the right one. That's a **race condition**.
- **Fix it by canceling:** Give each request an `AbortSignal`, and abort the old one when a new one starts. An aborted `fetch` rejects with an `AbortError`. Ignore that one, or the person sees an error message.
- **Or by checking:** Remember which text was searched for last, and ignore a response for any other. This also works when the request can't be canceled.
- **How long to wait:** A shorter wait feels quicker and sends more requests. Around 300 ms is common. Try it on a slow connection before you decide.

</details>

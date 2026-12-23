The timer lives in a closure, outside the function you return, so each call can cancel the one before it. Then the logic is two lines: clear, and set again. `clearTimeout(undefined)` is allowed, so the first call needs no special case.

Interviewers often ask how this differs from throttling. Debouncing waits for quiet, which suits a search box. Throttling runs at a steady rate while the calls keep coming, which suits scrolling.

`cancel` matters in a real app: when someone leaves the page, a search that's still waiting shouldn't run.

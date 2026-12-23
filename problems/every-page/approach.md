Each request depends on the answer to the one before, so this is a loop with `await` in it. `Promise.all` can't help, because you don't know the second cursor until the first page arrives.

Keep the items before checking whether to stop, or the last page goes missing. And compare the cursor with `null` directly. A check for truthiness would treat a cursor of 0 as the end, and you'd get a shorter list with no error to explain it.

The page limit is there because the end of this loop is decided by someone else's server.

There are two states: free, and in a pause. `waiting` holds the latest call that came in during a pause, and `isPausing` says whether there is one.

`runNow` is the only place where the function runs, and it always starts a pause. When the pause ends, either something is waiting and it goes through `runNow` again, or the state goes back to free. Sending both kinds of run through the same function is what gets the third rule right. If the run at the end of a pause doesn't start a new one, a call that comes just after it runs immediately, and you've saved twice in a moment.

The last call matters most. A version that simply ignores calls during the pause is only a few lines long, and it loses the final stroke: the person stops drawing, and what they see isn't what was saved.

Debouncing would wait until the drawing stops. Somebody who draws for ten minutes without a break would have nothing saved.

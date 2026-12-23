Keep a window over the list that never holds a repeat. Each new song stretches the end. If the song is already inside, shrink from the front until it isn't.

It looks like a loop inside a loop, but every song enters the window once and leaves at most once, so the work grows in step with the list. Checking every possible stretch would grow with the square of it.

You can also store where each song was last played and jump the start straight there. If you do, never let the start move backwards: with `A B B A`, the second `A` points at a copy that already left the window.

The check is `page.next_cursor is None`. `if not page.next_cursor` would treat a cursor of 0 like a missing one, because 0 is falsy, and the result would be incomplete without any error.

`await` lets the event loop run other tasks while this one waits for a page.

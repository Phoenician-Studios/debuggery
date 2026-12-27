The cursor is an `Integer`, because an `int` can't be `null`. The check is `page.nextCursor() == null`, so 0 is a cursor like any other.

`fetchPage` blocks the thread until the response has arrived. On a **virtual thread**, which Java has since version 21, that costs very little: while it waits, the operating system thread can run something else. So this simple loop also works on a server with thousands of requests at a time.

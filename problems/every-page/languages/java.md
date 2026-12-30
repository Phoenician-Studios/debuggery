The cursor is an `Integer`, because an `int` can't be `null`. The check is `page.nextCursor() == null`, so 0 is a cursor like any other.

`fetchPage` blocks the thread until the response has arrived. That costs very little on a **virtual thread**, a thread that Java manages itself and that isn't tied to one thread of the operating system. While it waits, the operating system thread can run something else, so this simple loop also works on a server with thousands of requests at a time. Java has had virtual threads since version 21.

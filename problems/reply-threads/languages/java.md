A record can't get more components later, so the solution doesn't copy a post. It wraps it in a `Conversation`, together with a list of replies. The name `Thread` is already taken in Java, by the class for running code at the same time.

A `LinkedHashMap` keeps its keys in the order in which they were added, so the second pass can go through its values. It also accepts `null` as a key. `get(null)` returns `null` here, so a post that starts a conversation doesn't need a check of its own.

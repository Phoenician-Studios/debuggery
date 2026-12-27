The third argument of `LinkedHashMap`, `true`, orders the entries by their last access. `get` and `put` then move an entry to the end by themselves. The other two arguments are the default capacity and load factor. `pollFirstEntry`, which Java has since version 21, removes the first entry.

A `LinkedHashMap` isn't safe to use from several threads. In this order, even `get` changes the map, so threads that only read need a lock too.

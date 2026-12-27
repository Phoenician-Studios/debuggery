`add` returns `false` when the set already has the song. So one call checks for a repeat and adds the song.

`songs.get(start)` takes constant time in an `ArrayList`. A `LinkedList` has to walk to that position every time, and then the whole method takes O(n²) in the worst case.

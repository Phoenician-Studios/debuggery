This is an LRU cache, for "least recently used", and it comes up in interviews a lot. The trick in JavaScript is that a `Map` already keeps its keys in the order they were added. Delete a key and set it again, and it moves to the end. The first key is then always the one to drop.

`set` deletes before it adds, for the same reason. It also checks the size _after_ adding, so replacing a value never pushes another one out.

In a language without an ordered map, you'd pair a hash map with a doubly linked list. Interviewers sometimes ask for that version, so it's worth being able to explain: the map finds an item, and the list moves it to the end without shifting the others.

Visit a node, then do the same for each neighbor that hasn't been seen. The recursion remembers the way back for you: when a room has nothing new, the function returns to the room before it.

Look at the first group. The attic is two steps from the hall, but this search got there through the kitchen and the garden. That's fine for finding groups and wrong for finding the shortest path.

`groups` starts a new search from every room that no earlier search reached. Each start is one group. In a graph whose edges go both ways, such a group is called a **connected component**.

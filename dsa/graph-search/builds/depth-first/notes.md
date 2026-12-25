Visit a room, and then do the same for each of its neighbors that hasn't been seen. The recursion remembers the way back: when a room leads to nothing new, the function returns to the room before it.

The first group in the output shows how it differs from a breadth-first search. The attic is only two steps from the hall, but this search got there through the kitchen and the garden. That doesn't matter when you're looking for groups, but it doesn't give you the shortest path.

`groups` starts a new search in every room that no earlier search has reached, and each of those is one group. In a graph whose edges go both ways, such a group is called a **connected component**.

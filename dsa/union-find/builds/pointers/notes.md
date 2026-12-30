Each item points to another item in its group, and the leader of the group points to itself. The leader is also called the root, or the representative. To find it, follow the pointers until you reach an item that points to itself. To join two groups, let one leader point to the other.

If you do only that, the pointers can form one long line, and `find` becomes O(n). Two additions prevent it:

- `union` attaches the smaller group to the larger one, which is called **union by size**. An item gets one step farther from its leader only when its group joins one that's at least as large, so its group at least doubles each time. That can happen at most log n times, so no path gets longer than that.
- `find` lets each item that it visits point to its grandparent, which makes the path half as long for the next time. Shortening paths while you follow them is called **path compression**, and this form of it is known as path halving.

`union` has to join the two leaders. If you let item `a` point to item `b` instead, `a` leaves its group, and the others stay behind.

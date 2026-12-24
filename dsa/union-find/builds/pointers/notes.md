Each item points to another item in its group, and the leader points to itself. The leader is also called the root, or the representative. To find the leader, follow the pointers until one points to itself. To join two groups, point one leader at the other.

Done carelessly, the pointers can form one long line and `find` becomes O(n). Two lines of code prevent that. `union` attaches the smaller group to the larger one, which is called **union by size**. An item gets a step further from its leader only when its group joins one at least as large, so its group at least doubles each time. That can happen log n times at most, and no path gets longer than that. And `find` makes the items it passes point to their grandparent, which halves the path for the next time. Shortening paths while you follow them is called **path compression**.

`union` has to join the leaders. If you point item `a` at item `b`, you take `a` out of its group and leave the others behind.

Each item points to another item in its group, and the leader points to itself. To find the leader, follow the pointers until one points to itself. To join two groups, point one leader at the other.

Done carelessly, the pointers can form one long line and `find` becomes O(n). Two lines of code prevent that. `union` attaches the smaller group to the larger one, so no path gets longer than log n. And `find` makes each item it passes point to its grandparent, which halves the path for the next time.

`union` has to join the leaders. If you point item `a` at item `b`, you take `a` out of its group and leave the others behind.

from dataclasses import dataclass


@dataclass(frozen=True, eq=False)
class Node[T]:
    item: T
    below: Node[T] | None


class LinkedStack[T]:
    def __init__(self, top: Node[T] | None = None) -> None:
        self._top = top

    def push(self, item: T) -> None:
        self._top = Node(item, self._top)

    def pop(self) -> T:
        if self._top is None:
            raise IndexError("The stack is empty")
        item = self._top.item
        self._top = self._top.below
        return item

    def copy(self) -> LinkedStack[T]:
        """A second stack with the same items. It shares the nodes, so this is O(1)."""
        return LinkedStack(self._top)

    def __iter__(self):
        node = self._top
        while node is not None:
            yield node.item
            node = node.below

    def __str__(self) -> str:
        return ", ".join(str(item) for item in self)


edits = LinkedStack[str]()
edits.push("write title")
edits.push("add photo")
saved = edits.copy()

edits.push("crop photo")
print(f"Undo: {edits.pop()}")
print(f"Undo: {edits.pop()}")
edits.push("add map")

print(f"Now: {edits}")
print(f"Saved: {saved}")

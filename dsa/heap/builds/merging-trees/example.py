from dataclasses import dataclass


@dataclass(eq=False)
class Node:
    item: int
    left: Node | None = None
    right: Node | None = None


def merge(a: Node | None, b: Node | None) -> Node | None:
    if a is None:
        return b
    if b is None:
        return a
    top, other = (a, b) if a.item <= b.item else (b, a)
    top.left, top.right = merge(top.right, other), top.left
    return top


class MergingHeap:
    def __init__(self, *items: int) -> None:
        self._top: Node | None = None
        for item in items:
            self.push(item)

    @property
    def is_empty(self) -> bool:
        return self._top is None

    def push(self, item: int) -> None:
        self._top = merge(self._top, Node(item))

    def pop(self) -> int:
        if self._top is None:
            raise IndexError("The heap is empty")
        item = self._top.item
        self._top = merge(self._top.left, self._top.right)
        return item

    def absorb(self, other: MergingHeap) -> None:
        """Takes everything from the other heap, which is empty afterwards."""
        self._top = merge(self._top, other._top)
        other._top = None


morning = MergingHeap(9, 4, 7)
evening = MergingHeap(8, 1, 6)
print(f"First in the morning: {morning.pop()}")

morning.absorb(evening)
rest = []
while not morning.is_empty:
    rest.append(morning.pop())
print("Both together:", *rest)
print(f"Evening is {'empty' if evening.is_empty else 'not empty'}")

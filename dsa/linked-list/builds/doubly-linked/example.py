class Node[T]:
    def __init__(self, value: T) -> None:
        self.value = value
        self.previous: Node[T] = self
        self.next: Node[T] = self


class DoublyLinkedList[T]:
    def __init__(self) -> None:
        self._ends: Node[T | None] = Node(None)

    def add_first(self, value: T) -> Node[T]:
        return self._insert_after(self._ends, Node(value))

    def add_last(self, value: T) -> Node[T]:
        return self._insert_after(self._ends.previous, Node(value))

    def remove(self, node: Node[T]) -> None:
        """The node has to be in this list."""
        node.previous.next = node.next
        node.next.previous = node.previous

    def move_to_front(self, node: Node[T]) -> None:
        self.remove(node)
        self._insert_after(self._ends, node)

    def _insert_after(self, place: Node[T], node: Node[T]) -> Node[T]:
        node.previous = place
        node.next = place.next
        place.next.previous = node
        place.next = node
        return node

    def __iter__(self):
        node = self._ends.next
        while node is not self._ends:
            yield node.value
            node = node.next

    def __str__(self) -> str:
        return " <-> ".join(str(value) for value in self)


recent = DoublyLinkedList[str]()
notes = recent.add_last("notes")
photos = recent.add_last("photos")
recent.add_last("music")
recent.add_first("mail")
print(f"Start: {recent}")

recent.move_to_front(photos)
print(f"Photos opened: {recent}")

recent.remove(notes)
print(f"Notes closed: {recent}")

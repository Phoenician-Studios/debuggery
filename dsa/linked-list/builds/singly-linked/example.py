from dataclasses import dataclass


@dataclass(eq=False)
class Node[T]:
    value: T
    next: Node[T] | None = None


class LinkedList[T]:
    def __init__(self) -> None:
        self._head: Node[T] | None = None
        self._tail: Node[T] | None = None

    def prepend(self, value: T) -> None:
        self._head = Node(value, self._head)
        if self._tail is None:
            self._tail = self._head

    def append(self, value: T) -> None:
        node = Node(value)
        if self._tail is None:
            self._head = node
        else:
            self._tail.next = node
        self._tail = node

    def remove(self, value: T) -> bool:
        """Removes the first match. Returns whether there was one."""
        previous, node = None, self._head
        while node is not None and node.value != value:
            previous, node = node, node.next
        if node is None:
            return False

        if previous is None:
            self._head = node.next
        else:
            previous.next = node.next
        if node is self._tail:
            self._tail = previous
        return True

    def reverse(self) -> None:
        previous, node = None, self._head
        self._tail = self._head
        while node is not None:
            following = node.next
            node.next = previous
            previous, node = node, following
        self._head = previous

    def __iter__(self):
        node = self._head
        while node is not None:
            yield node.value
            node = node.next

    def __str__(self) -> str:
        return " -> ".join(str(value) for value in self)


stops = LinkedList[str]()
stops.append("Park")
stops.append("Museum")
stops.append("Harbor")
stops.prepend("Station")
print(f"Route: {stops}")

stops.remove("Harbor")
stops.append("Market")
print(f"Harbor replaced: {stops}")

stops.reverse()
print(f"Way back: {stops}")

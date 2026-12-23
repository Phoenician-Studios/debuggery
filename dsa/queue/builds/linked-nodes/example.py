from dataclasses import dataclass


@dataclass(eq=False)
class Node[T]:
    item: T
    next: Node[T] | None = None


class LinkedQueue[T]:
    def __init__(self) -> None:
        self._first: Node[T] | None = None
        self._last: Node[T] | None = None

    @property
    def is_empty(self) -> bool:
        return self._first is None

    def enqueue(self, item: T) -> None:
        node = Node(item)
        if self._last is None:
            self._first = node
        else:
            self._last.next = node
        self._last = node

    def dequeue(self) -> T:
        if self._first is None:
            raise IndexError("The queue is empty")
        item = self._first.item
        self._first = self._first.next
        if self._first is None:
            self._last = None
        return item


orders = LinkedQueue[str]()
orders.enqueue("soup")
print(f"Serving {orders.dequeue()}")

orders.enqueue("salad")
orders.enqueue("bread")
while not orders.is_empty:
    print(f"Serving {orders.dequeue()}")

try:
    orders.dequeue()
except IndexError as error:
    print(error)

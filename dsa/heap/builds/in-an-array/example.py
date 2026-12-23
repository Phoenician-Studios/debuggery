from collections.abc import Iterable


class MinHeap:
    def __init__(self, items: Iterable[int] = ()) -> None:
        self._items = list(items)
        for index in reversed(range(len(self._items) // 2)):
            self._sift_down(index)

    def __len__(self) -> int:
        return len(self._items)

    def push(self, item: int) -> None:
        self._items.append(item)
        self._sift_up(len(self) - 1)

    def pop(self) -> int:
        if not self._items:
            raise IndexError("The heap is empty")
        self._swap(0, len(self) - 1)
        smallest = self._items.pop()
        self._sift_down(0)
        return smallest

    def __str__(self) -> str:
        return " ".join(str(item) for item in self._items)

    def _sift_up(self, index: int) -> None:
        while index > 0:
            parent = (index - 1) // 2
            if self._items[parent] <= self._items[index]:
                return
            self._swap(index, parent)
            index = parent

    def _sift_down(self, index: int) -> None:
        while True:
            smallest = index
            for child in (2 * index + 1, 2 * index + 2):
                if child < len(self) and self._items[child] < self._items[smallest]:
                    smallest = child
            if smallest == index:
                return
            self._swap(index, smallest)
            index = smallest

    def _swap(self, a: int, b: int) -> None:
        self._items[a], self._items[b] = self._items[b], self._items[a]


heap = MinHeap([9, 4, 7, 1, 8, 2])
print(f"Inside: {heap}")

heap.push(3)
print(f"After adding 3: {heap}")

taken = []
while heap:
    taken.append(heap.pop())
print("Taken out:", *taken)

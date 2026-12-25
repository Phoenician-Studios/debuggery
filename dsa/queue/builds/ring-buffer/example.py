class RingQueue[T]:
    def __init__(self) -> None:
        self._block: list[T | None] = [None] * 4
        self._start = 0
        self._length = 0

    def __len__(self) -> int:
        return self._length

    def enqueue(self, item: T) -> None:
        if self._length == len(self._block):
            self._grow()
        self._block[self._slot(self._length)] = item
        self._length += 1

    def dequeue(self) -> T:
        if self._length == 0:
            raise IndexError("The queue is empty")
        item = self._block[self._start]
        self._block[self._start] = None
        self._start = self._slot(1)
        self._length -= 1
        return item

    def slots(self) -> str:
        """What each slot of the block holds, to show how the queue wraps around."""
        return " ".join("-" if item is None else str(item) for item in self._block)

    def _slot(self, offset: int) -> int:
        """The slot that is this many places behind the front."""
        return (self._start + offset) % len(self._block)

    def _grow(self) -> None:
        bigger: list[T | None] = [None] * (len(self._block) * 2)
        for i in range(self._length):
            bigger[i] = self._block[self._slot(i)]
        self._block = bigger
        self._start = 0


jobs = RingQueue[str]()
for job in ["A", "B", "C", "D"]:
    jobs.enqueue(job)
print(f"Slots: {jobs.slots()}")

print(f"Took {jobs.dequeue()} and {jobs.dequeue()}")
jobs.enqueue("E")
print(f"Slots: {jobs.slots()}")

jobs.enqueue("F")
jobs.enqueue("G")
print(f"Slots: {jobs.slots()}")
print(f"Next is {jobs.dequeue()}, {len(jobs)} left")

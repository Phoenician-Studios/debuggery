class TwoStackQueue[T]:
    def __init__(self) -> None:
        self._arriving: list[T] = []
        self._leaving: list[T] = []

    def enqueue(self, item: T) -> None:
        self._arriving.append(item)

    def dequeue(self) -> T:
        if not self._leaving:
            self._refill()
        if not self._leaving:
            raise IndexError("The queue is empty")
        return self._leaving.pop()

    def _refill(self) -> None:
        print(f"Moving {len(self._arriving)} to the other stack")
        while self._arriving:
            self._leaving.append(self._arriving.pop())


calls = TwoStackQueue[str]()
calls.enqueue("Ana")
calls.enqueue("Bo")
calls.enqueue("Cy")
print(f"Answering {calls.dequeue()}")

calls.enqueue("Dee")
print(f"Answering {calls.dequeue()}")
print(f"Answering {calls.dequeue()}")
print(f"Answering {calls.dequeue()}")

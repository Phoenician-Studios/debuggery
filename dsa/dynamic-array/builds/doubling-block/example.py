class DynamicArray[T]:
    def __init__(self) -> None:
        self._block: list[T | None] = [None] * 2
        self._length = 0

    def __len__(self) -> int:
        return self._length

    @property
    def capacity(self) -> int:
        return len(self._block)

    def __getitem__(self, index: int) -> T:
        self._check(index)
        return self._block[index]

    def append(self, item: T) -> None:
        self.insert(self._length, item)

    def insert(self, index: int, item: T) -> None:
        if index != self._length:
            self._check(index)
        if self._length == self.capacity:
            self._grow()
        for i in range(self._length, index, -1):
            self._block[i] = self._block[i - 1]
        self._block[index] = item
        self._length += 1

    def remove(self, index: int) -> T:
        removed = self[index]
        for i in range(index, self._length - 1):
            self._block[i] = self._block[i + 1]
        self._length -= 1
        self._block[self._length] = None
        return removed

    def _grow(self) -> None:
        bigger: list[T | None] = [None] * (self.capacity * 2)
        for i in range(self._length):
            bigger[i] = self._block[i]
        self._block = bigger

    def _check(self, index: int) -> None:
        if not 0 <= index < self._length:
            raise IndexError(f"No item at {index}, length is {self._length}")


cities = DynamicArray[str]()
for city in ["Lagos", "Lima", "Oslo", "Pune", "Quito"]:
    cities.append(city)
    print(f"{len(cities)} of {cities.capacity} slots used")

cities.insert(1, "Leeds")
print(f"Position 1: {cities[1]}, position 2: {cities[2]}")
print(f"Removed {cities.remove(0)}, first is now {cities[0]}")

try:
    cities[7]
except IndexError as error:
    print(error)

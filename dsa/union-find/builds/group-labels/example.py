class Groups:
    def __init__(self, size: int) -> None:
        self._labels = list(range(size))
        self.count = size

    def find(self, item: int) -> int:
        return self._labels[item]

    def union(self, a: int, b: int) -> bool:
        """Returns False when they were already together."""
        old, new = self.find(a), self.find(b)
        if old == new:
            return False
        self._labels = [new if label == old else label for label in self._labels]
        self.count -= 1
        return True

    def together(self, a: int, b: int) -> bool:
        return self.find(a) == self.find(b)

    def __str__(self) -> str:
        return " ".join(str(label) for label in self._labels)


computers = Groups(6)
computers.union(0, 1)
computers.union(2, 3)
print(f"0 and 3 together: {str(computers.together(0, 3)).lower()}")

print(f"Joined 1 and 3: {str(computers.union(1, 3)).lower()}")
print(f"0 and 3 together: {str(computers.together(0, 3)).lower()}")
print(f"Joined 0 and 2: {str(computers.union(0, 2)).lower()}")
print(f"Groups: {computers.count}")
print(f"Labels: {computers}")

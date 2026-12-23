class Groups:
    def __init__(self, size: int) -> None:
        self._parents = list(range(size))
        self._sizes = [1] * size
        self.count = size

    def find(self, item: int) -> int:
        while self._parents[item] != item:
            self._parents[item] = self._parents[self._parents[item]]
            item = self._parents[item]
        return item

    def union(self, a: int, b: int) -> bool:
        """Returns False when they were already together."""
        large, small = self.find(a), self.find(b)
        if large == small:
            return False
        if self._sizes[large] < self._sizes[small]:
            large, small = small, large
        self._parents[small] = large
        self._sizes[large] += self._sizes[small]
        self.count -= 1
        return True

    def together(self, a: int, b: int) -> bool:
        return self.find(a) == self.find(b)

    def size_of(self, item: int) -> int:
        return self._sizes[self.find(item)]


computers = Groups(6)
computers.union(0, 1)
computers.union(2, 3)
print(f"0 and 3 together: {str(computers.together(0, 3)).lower()}")

print(f"Joined 1 and 3: {str(computers.union(1, 3)).lower()}")
print(f"0 and 3 together: {str(computers.together(0, 3)).lower()}")
print(f"Joined 0 and 2: {str(computers.union(0, 2)).lower()}")
print(f"Groups: {computers.count}")
print(f"Size of 3's group: {computers.size_of(3)}")

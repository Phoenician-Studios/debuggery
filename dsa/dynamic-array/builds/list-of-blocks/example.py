BLOCK_SIZE = 4


class BlockList[T]:
    def __init__(self) -> None:
        self._blocks: list[list[T | None]] = []
        self._length = 0

    def __len__(self) -> int:
        return self._length

    @property
    def block_count(self) -> int:
        return len(self._blocks)

    def append(self, item: T) -> None:
        if self._length == len(self._blocks) * BLOCK_SIZE:
            self._blocks.append([None] * BLOCK_SIZE)
        block, slot = divmod(self._length, BLOCK_SIZE)
        self._blocks[block][slot] = item
        self._length += 1

    def __getitem__(self, index: int) -> T:
        if not 0 <= index < self._length:
            raise IndexError(f"No item at {index}")
        block, slot = divmod(index, BLOCK_SIZE)
        return self._blocks[block][slot]


squares = BlockList[int]()
for n in range(10):
    squares.append(n * n)

print(f"{len(squares)} items in {squares.block_count} blocks")
print(f"Item 6 is {squares[6]}, in block 1 at slot 2")
print(f"Item 9 is {squares[9]}, in block 2 at slot 1")

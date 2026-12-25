def pairs(size: int) -> int:
    count = 0
    for _ in range(size):
        for _ in range(size):
            count += 1
    return count


def combinations(size: int) -> int:
    if size == 0:
        return 1
    without = combinations(size - 1)
    including = combinations(size - 1)
    return without + including


for size in [5, 10, 20]:
    print(f"{size} items: {pairs(size)} pairs, {combinations(size)} combinations")

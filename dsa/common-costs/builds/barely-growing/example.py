def halvings(size: int) -> int:
    count = 0
    while size > 1:
        size //= 2
        count += 1
    return count


for size in [1000, 2000, 1_000_000]:
    print(f"{size} items: 1 step for O(1), {halvings(size)} for O(log n)")

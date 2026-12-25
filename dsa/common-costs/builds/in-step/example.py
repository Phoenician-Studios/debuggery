def sorting_steps(size: int) -> int:
    if size == 1:
        return 0
    return size + 2 * sorting_steps(size // 2)


for size in [8, 64, 1024]:
    print(f"{size} items: {size} steps for O(n), {sorting_steps(size)} for O(n log n)")

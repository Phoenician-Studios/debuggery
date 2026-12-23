def sorting_steps(size: int) -> int:
    if size == 1:
        return 0
    return size + 2 * sorting_steps(size // 2)


for size in [8, 64, 1024]:
    print(f"{size}: {size} or {sorting_steps(size)} steps")

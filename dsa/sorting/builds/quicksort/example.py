from random import randint


def quicksort(items: list[int], start: int = 0, end: int | None = None) -> None:
    if end is None:
        end = len(items) - 1
    if start >= end:
        return
    pivot = items[randint(start, end)]
    smaller_end, i, larger_start = start, start, end
    while i <= larger_start:
        if items[i] < pivot:
            items[i], items[smaller_end] = items[smaller_end], items[i]
            smaller_end += 1
            i += 1
        elif items[i] > pivot:
            items[i], items[larger_start] = items[larger_start], items[i]
            larger_start -= 1
        else:
            i += 1
    quicksort(items, start, smaller_end - 1)
    quicksort(items, larger_start + 1, end)


scores = [7, 2, 9, 2, 5, 7, 1]
quicksort(scores)
print("Sorted:", *scores)
quicksort(scores)
print("Sorted again:", *scores)

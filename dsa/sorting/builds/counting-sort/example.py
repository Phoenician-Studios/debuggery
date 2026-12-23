from collections.abc import Iterable


def count_each(ratings: Iterable[int], highest: int) -> list[int]:
    counts = [0] * highest
    for rating in ratings:
        counts[rating - 1] += 1
    return counts


def counting_sort(ratings: Iterable[int], highest: int) -> list[int]:
    ordered = []
    for value, count in enumerate(count_each(ratings, highest), start=1):
        ordered.extend([value] * count)
    return ordered


ratings = [4, 5, 3, 5, 1, 4, 5]
print("Counts:", *count_each(ratings, 5))
print("Sorted:", *counting_sort(ratings, 5))

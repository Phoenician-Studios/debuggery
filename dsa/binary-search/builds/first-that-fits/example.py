from collections.abc import Callable, Sequence


def first_that_fits(low: int, high: int, fits: Callable[[int], bool]) -> int:
    """The first number from low up to high that fits, or high when none of the others do."""
    while low < high:
        middle = (low + high) // 2
        if fits(middle):
            high = middle
        else:
            low = middle + 1
    return low


def trips_needed(boxes: Sequence[int], van_size: int) -> int:
    """Boxes are loaded in order, and a new trip starts when the next one doesn't fit."""
    trips, load = 1, 0
    for box in boxes:
        if load + box > van_size:
            trips += 1
            load = 0
        load += box
    return trips


ages = [3, 8, 8, 8, 21]
start = first_that_fits(0, len(ages), lambda i: ages[i] >= 8)
end = first_that_fits(0, len(ages), lambda i: ages[i] > 8)
print(f"First 8 at {start}, and there are {end - start}")
print(f"A 50 would go at {first_that_fits(0, len(ages), lambda i: ages[i] >= 50)}")

boxes = [4, 2, 7, 5, 3]
van_size = first_that_fits(max(boxes), sum(boxes), lambda size: trips_needed(boxes, size) <= 3)
print(f"Smallest van for 3 trips: {van_size}")

from collections.abc import Sequence


def next_departure(departures: Sequence[int], minute: int) -> int | None:
    low = 0
    high = len(departures)
    while low < high:
        middle = (low + high) // 2
        if departures[middle] < minute:
            low = middle + 1
        else:
            high = middle
    return departures[low] if low < len(departures) else None

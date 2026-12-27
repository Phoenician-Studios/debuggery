from collections.abc import Iterable


def busiest_stretch(visits: Iterable[int], minutes: int) -> int:
    ordered = sorted(visits)
    start = 0
    busiest = 0

    for end, visit in enumerate(ordered):
        while visit - ordered[start] >= minutes:
            start += 1
        busiest = max(busiest, end - start + 1)
    return busiest

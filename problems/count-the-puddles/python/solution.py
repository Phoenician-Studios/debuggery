from collections.abc import Iterable

type Square = tuple[int, int]


def count_puddles(floor: Iterable[str]) -> int:
    wet = {
        (row, column)
        for row, squares in enumerate(floor)
        for column, square in enumerate(squares)
        if square == "~"
    }
    seen: set[Square] = set()
    puddles = 0

    for first in wet:
        if first in seen:
            continue
        puddles += 1
        seen.add(first)
        to_visit = [first]
        while to_visit:
            for neighbor in neighbors_of(to_visit.pop()):
                if neighbor in wet and neighbor not in seen:
                    seen.add(neighbor)
                    to_visit.append(neighbor)
    return puddles


def neighbors_of(square: Square) -> list[Square]:
    row, column = square
    return [(row - 1, column), (row + 1, column), (row, column - 1), (row, column + 1)]

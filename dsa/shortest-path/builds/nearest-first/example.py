from typing import NamedTuple

type Roads = dict[str, dict[str, int]]


class Best(NamedTuple):
    distance: int
    came_from: str | None


def shortest_paths(roads: Roads, start: str) -> dict[str, Best]:
    best = {start: Best(0, None)}
    settled: set[str] = set()
    while waiting := best.keys() - settled:
        nearest = min(waiting, key=lambda place: best[place].distance)
        settled.add(nearest)
        for other, length in roads[nearest].items():
            distance = best[nearest].distance + length
            if other not in best or distance < best[other].distance:
                best[other] = Best(distance, nearest)
    return best


def path_to(place: str, best: dict[str, Best]) -> str:
    came_from = best[place].came_from
    return place if came_from is None else f"{path_to(came_from, best)}, {place}"


roads: Roads = {
    "Ashford": {"Brook": 4, "Clay": 1},
    "Brook": {"Dunmore": 5},
    "Clay": {"Brook": 2, "Dunmore": 8},
    "Dunmore": {},
    "Elm": {"Ashford": 3},
}
best = shortest_paths(roads, "Ashford")
for place in roads:
    if place in best:
        print(f"{place}, {best[place].distance} km: {path_to(place, best)}")
    else:
        print(f"{place}: no way there")

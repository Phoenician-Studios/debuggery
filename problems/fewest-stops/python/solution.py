from collections import defaultdict, deque
from collections.abc import Iterable

type Connection = tuple[str, str]


def find_route(connections: Iterable[Connection], start: str, end: str) -> list[str] | None:
    neighbors: defaultdict[str, list[str]] = defaultdict(list)
    for a, b in connections:
        neighbors[a].append(b)
        neighbors[b].append(a)

    came_from: dict[str, str | None] = {start: None}
    queue = deque([start])
    while queue:
        station = queue.popleft()
        if station == end:
            return route_to(station, came_from)
        for neighbor in neighbors[station]:
            if neighbor not in came_from:
                came_from[neighbor] = station
                queue.append(neighbor)
    return None


def route_to(end: str, came_from: dict[str, str | None]) -> list[str]:
    route: list[str] = []
    station: str | None = end
    while station is not None:
        route.append(station)
        station = came_from[station]
    route.reverse()
    return route

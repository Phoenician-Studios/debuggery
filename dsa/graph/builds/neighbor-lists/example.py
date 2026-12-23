from collections.abc import Iterable, Sequence


class Graph:
    def __init__(self, nodes: Iterable[str]) -> None:
        self._neighbors: dict[str, list[str]] = {node: [] for node in nodes}

    def connect(self, a: str, b: str) -> None:
        self._neighbors[a].append(b)
        self._neighbors[b].append(a)

    def is_connected(self, a: str, b: str) -> bool:
        return b in self._neighbors[a]

    def neighbors(self, node: str) -> Sequence[str]:
        return tuple(self._neighbors[node])

    @property
    def entries(self) -> int:
        return sum(len(nodes) for nodes in self._neighbors.values())


roads = Graph(["Ashford", "Brook", "Clay", "Dunmore", "Elm"])
roads.connect("Ashford", "Brook")
roads.connect("Ashford", "Clay")
roads.connect("Clay", "Dunmore")

print("Next to Ashford:", *roads.neighbors("Ashford"))
print(f"Brook to Clay: {str(roads.is_connected('Brook', 'Clay')).lower()}")
print(f"Clay to Ashford: {str(roads.is_connected('Clay', 'Ashford')).lower()}")
print(f"Next to Elm: {' '.join(roads.neighbors('Elm')) or 'nothing'}")
print(f"Entries stored: {roads.entries}")

from collections.abc import Iterable, Sequence


class Graph:
    def __init__(self, nodes: Iterable[str]) -> None:
        self._neighbours: dict[str, list[str]] = {node: [] for node in nodes}

    def connect(self, a: str, b: str) -> None:
        self._neighbours[a].append(b)
        self._neighbours[b].append(a)

    def is_connected(self, a: str, b: str) -> bool:
        return b in self._neighbours[a]

    def neighbours(self, node: str) -> Sequence[str]:
        return tuple(self._neighbours[node])

    @property
    def entries(self) -> int:
        return sum(len(nodes) for nodes in self._neighbours.values())


roads = Graph(["Ashford", "Brook", "Clay", "Dunmore", "Elm"])
roads.connect("Ashford", "Brook")
roads.connect("Ashford", "Clay")
roads.connect("Clay", "Dunmore")

print("Next to Ashford:", *roads.neighbours("Ashford"))
print(f"Brook to Clay: {str(roads.is_connected('Brook', 'Clay')).lower()}")
print(f"Clay to Ashford: {str(roads.is_connected('Clay', 'Ashford')).lower()}")
print(f"Next to Elm: {' '.join(roads.neighbours('Elm')) or 'nothing'}")
print(f"Entries stored: {roads.entries}")

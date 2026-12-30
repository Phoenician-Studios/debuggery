from collections.abc import Iterable, Sequence


class Graph:
    def __init__(self, nodes: Iterable[str]) -> None:
        self._neighbors: dict[str, list[str]] = {node: [] for node in nodes}

    def connect(self, a: str, b: str) -> None:
        self._neighbors[a].append(b)
        self._neighbors[b].append(a)

    def has_edge(self, a: str, b: str) -> bool:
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
print(f"Road between Brook and Clay: {str(roads.has_edge('Brook', 'Clay')).lower()}")
print(f"Road between Clay and Ashford: {str(roads.has_edge('Clay', 'Ashford')).lower()}")
print(f"Next to Elm: {' '.join(roads.neighbors('Elm')) or 'nothing'}")
print(f"Entries stored: {roads.entries}")

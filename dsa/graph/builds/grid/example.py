from collections.abc import Sequence


class Graph:
    def __init__(self, nodes: Sequence[str]) -> None:
        self._numbers = {node: number for number, node in enumerate(nodes)}
        self._cells = [[False] * len(nodes) for _ in nodes]

    def connect(self, a: str, b: str) -> None:
        row, column = self._numbers[a], self._numbers[b]
        self._cells[row][column] = True
        self._cells[column][row] = True

    def has_edge(self, a: str, b: str) -> bool:
        return self._cells[self._numbers[a]][self._numbers[b]]

    def neighbors(self, node: str) -> list[str]:
        row = self._cells[self._numbers[node]]
        return [other for other, connected in zip(self._numbers, row) if connected]

    def __str__(self) -> str:
        return "\n".join("".join("#" if cell else "." for cell in row) for row in self._cells)


roads = Graph(["Ashford", "Brook", "Clay", "Dunmore", "Elm"])
roads.connect("Ashford", "Brook")
roads.connect("Ashford", "Clay")
roads.connect("Clay", "Dunmore")

print("Next to Ashford:", *roads.neighbors("Ashford"))
print(f"Road between Brook and Clay: {str(roads.has_edge('Brook', 'Clay')).lower()}")
print(f"Road between Clay and Ashford: {str(roads.has_edge('Clay', 'Ashford')).lower()}")
print(f"The grid:\n{roads}")

from dataclasses import dataclass


@dataclass(eq=False)
class Node:
    value: int
    left: Node | None = None
    right: Node | None = None


class SearchTree:
    def __init__(self) -> None:
        self._root: Node | None = None

    def add(self, value: int) -> None:
        self._root = add_to(self._root, value)

    def remove(self, value: int) -> None:
        self._root = remove_from(self._root, value)

    def __contains__(self, value: int) -> bool:
        node = self._root
        while node and node.value != value:
            node = node.left if value < node.value else node.right
        return node is not None

    @property
    def values(self) -> list[int]:
        values: list[int] = []
        collect_in_order(self._root, values)
        return values

    @property
    def height(self) -> int:
        return height_of(self._root)


def add_to(node: Node | None, value: int) -> Node:
    if node is None:
        return Node(value)
    if value < node.value:
        node.left = add_to(node.left, value)
    if value > node.value:
        node.right = add_to(node.right, value)
    return node


def remove_from(node: Node | None, value: int) -> Node | None:
    if node is None:
        return None
    if value < node.value:
        node.left = remove_from(node.left, value)
    elif value > node.value:
        node.right = remove_from(node.right, value)
    elif node.left is None:
        return node.right
    elif node.right is None:
        return node.left
    else:
        node.value = smallest_in(node.right)
        node.right = remove_from(node.right, node.value)
    return node


def smallest_in(node: Node) -> int:
    while node.left:
        node = node.left
    return node.value


def collect_in_order(node: Node | None, values: list[int]) -> None:
    if node:
        collect_in_order(node.left, values)
        values.append(node.value)
        collect_in_order(node.right, values)


def height_of(node: Node | None) -> int:
    return 1 + max(height_of(node.left), height_of(node.right)) if node else 0


tree = SearchTree()
for value in [50, 30, 70, 20, 40, 60]:
    tree.add(value)
print("Values:", *tree.values)
print(f"Has 40: {'yes' if 40 in tree else 'no'}, has 45: {'yes' if 45 in tree else 'no'}")

tree.remove(50)
print("Without 50:", *tree.values)
print(f"Height: {tree.height}")

in_sorted_order = SearchTree()
for value in range(1, 8):
    in_sorted_order.add(value)
print(f"Height after adding 1 to 7 in order: {in_sorted_order.height}")

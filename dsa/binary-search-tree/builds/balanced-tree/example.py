from dataclasses import dataclass


@dataclass(eq=False)
class Node:
    value: int
    height: int = 1
    left: Node | None = None
    right: Node | None = None


def height_of(node: Node | None) -> int:
    return node.height if node else 0


def balance_factor_of(node: Node) -> int:
    return height_of(node.left) - height_of(node.right)


def update_height(node: Node) -> None:
    node.height = 1 + max(height_of(node.left), height_of(node.right))


def rotate_right(parent: Node) -> Node:
    child = parent.left
    parent.left, child.right = child.right, parent
    update_height(parent)
    update_height(child)
    return child


def rotate_left(parent: Node) -> Node:
    child = parent.right
    parent.right, child.left = child.left, parent
    update_height(parent)
    update_height(child)
    return child


def balance(node: Node) -> Node:
    if balance_factor_of(node) > 1:
        if balance_factor_of(node.left) < 0:
            node.left = rotate_left(node.left)
        return rotate_right(node)
    if balance_factor_of(node) < -1:
        if balance_factor_of(node.right) > 0:
            node.right = rotate_right(node.right)
        return rotate_left(node)
    return node


def add(node: Node | None, value: int) -> Node:
    if node is None:
        return Node(value)
    if value < node.value:
        node.left = add(node.left, value)
    if value > node.value:
        node.right = add(node.right, value)
    update_height(node)
    return balance(node)


def draw(node: Node | None) -> str:
    """The tree on one line, with each node's children in brackets after it."""
    if node is None:
        return "-"
    if node.left is None and node.right is None:
        return str(node.value)
    return f"{node.value}({draw(node.left)} {draw(node.right)})"


tree = None
for value in range(1, 8):
    tree = add(tree, value)
    print(f"Add {value}: {draw(tree)}")

inside = None
for value in [30, 10, 20]:
    inside = add(inside, value)
print(f"30, 10, 20: {draw(inside)}")

from typing import NamedTuple


class Item(NamedTuple):
    name: str
    price: int


def ways_to_spend(items: list[Item], left: int) -> list[list[str]]:
    if left == 0:
        return [[]]
    if not items or left < 0:
        return []
    first, *rest = items
    taking = [[first.name, *way] for way in ways_to_spend(rest, left - first.price)]
    return taking + ways_to_spend(rest, left)


items = [Item("bread", 3), Item("cheese", 5), Item("jam", 4), Item("milk", 2), Item("tea", 6)]
for way in ways_to_spend(items, 9):
    print("Costs 9:", ", ".join(way))

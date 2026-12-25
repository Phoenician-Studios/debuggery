from typing import NamedTuple


class Item(NamedTuple):
    name: str
    price: int


def ways_to_spend(items: list[Item], total: int) -> list[list[str]]:
    answers: list[list[str]] = []
    chosen: list[str] = []

    def choose(start: int, left: int) -> None:
        if left == 0:
            answers.append(chosen.copy())
            return
        for i in range(start, len(items)):
            name, price = items[i]
            if price > left:
                continue
            chosen.append(name)
            choose(i + 1, left - price)
            chosen.pop()

    choose(0, total)
    return answers


items = [Item("bread", 3), Item("cheese", 5), Item("jam", 4), Item("milk", 2), Item("tea", 6)]
for way in ways_to_spend(items, 9):
    print("Costs 9:", ", ".join(way))

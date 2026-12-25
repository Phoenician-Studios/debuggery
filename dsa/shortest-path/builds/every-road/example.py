from math import inf

type Road = tuple[str, str, int]


def cheapest_from(start: str, places: list[str], roads: list[Road]) -> dict[str, float]:
    costs: dict[str, float] = {place: inf for place in places}
    costs[start] = 0
    for _ in places:
        improved = False
        for origin, to, cost in roads:
            if costs[origin] + cost < costs[to]:
                costs[to] = costs[origin] + cost
                improved = True
        if not improved:
            return costs
    raise ValueError("There's a loop that keeps getting cheaper")


places = ["home", "hill", "valley", "work"]
roads = [
    ("valley", "work", 5),
    ("home", "valley", 3),
    ("home", "hill", 6),
    ("hill", "valley", -4),
]
costs = cheapest_from("home", places, roads)
print("Battery used:", ", ".join(f"{place} {cost}" for place, cost in costs.items()))

try:
    cheapest_from("home", places, [*roads, ("valley", "hill", 3)])
except ValueError as error:
    print(error)

def with_setup(items: int) -> int:
    return 50 + 3 * items


def every_pair(items: int) -> int:
    return items * items


for items in [5, 100, 1000]:
    print(f"{items} items: {with_setup(items)} steps with a setup, {every_pair(items)} for every pair")

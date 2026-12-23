def looks_to_greet(guests: int) -> int:
    looks = 0
    for _ in range(guests):
        looks += 1
    return looks


def pairs_to_introduce(guests: int) -> int:
    pairs = 0
    for first in range(guests):
        for _ in range(first + 1, guests):
            pairs += 1
    return pairs


for guests in [10, 20, 40]:
    print(f"{guests} guests: {looks_to_greet(guests)} looks, {pairs_to_introduce(guests)} pairs")

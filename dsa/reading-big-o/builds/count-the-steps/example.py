def greetings(guests: int) -> int:
    count = 0
    for _ in range(guests):
        count += 1
    return count


def introductions(guests: int) -> int:
    count = 0
    for first in range(guests):
        for _ in range(first + 1, guests):
            count += 1
    return count


for guests in [10, 20, 40]:
    print(f"{guests} guests: {greetings(guests)} greetings, {introductions(guests)} introductions")

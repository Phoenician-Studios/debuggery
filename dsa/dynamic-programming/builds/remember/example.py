from collections.abc import Sequence
from math import inf


def fewest_stamps(stamps: Sequence[int], postage: int) -> float:
    known: dict[int, float] = {0: 0}

    def fewest(amount: int) -> float:
        if amount in known:
            return known[amount]
        smaller = (fewest(amount - stamp) for stamp in stamps if stamp <= amount)
        known[amount] = min(smaller, default=inf) + 1
        return known[amount]

    return fewest(postage)


def describe(stamps: Sequence[int], postage: int) -> str:
    count = fewest_stamps(stamps, postage)
    return "not possible" if count == inf else f"{count} stamps"


print(f"8 from 1, 4 and 5: {describe([1, 4, 5], 8)}")
print(f"100 from 1, 4 and 5: {describe([1, 4, 5], 100)}")
print(f"7 from 4 and 6: {describe([4, 6], 7)}")

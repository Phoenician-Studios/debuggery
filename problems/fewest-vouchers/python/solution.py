import math
from collections.abc import Collection


def fewest_vouchers(values: Collection[int], amount: int) -> int | None:
    # fewest[n] is the answer for the amount n. Infinity means that it can't be paid.
    fewest: list[float] = [0]
    for part in range(1, amount + 1):
        options = (fewest[part - value] + 1 for value in values if value <= part)
        fewest.append(min(options, default=math.inf))
    answer = fewest[amount]
    return None if answer == math.inf else int(answer)

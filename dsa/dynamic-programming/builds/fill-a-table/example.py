from collections.abc import Sequence
from math import inf


def fill_table(stamps: Sequence[int], postage: int) -> tuple[list[float], list[int]]:
    fewest: list[float] = [0] + [inf] * postage
    last_stamp = [0] * (postage + 1)
    for amount in range(1, postage + 1):
        for stamp in stamps:
            if stamp <= amount and fewest[amount - stamp] + 1 < fewest[amount]:
                fewest[amount] = fewest[amount - stamp] + 1
                last_stamp[amount] = stamp
    return fewest, last_stamp


def stamps_for(stamps: Sequence[int], postage: int) -> str:
    fewest, last_stamp = fill_table(stamps, postage)
    if fewest[postage] == inf:
        return "not possible"
    used = []
    left = postage
    while left > 0:
        used.append(str(last_stamp[left]))
        left -= last_stamp[left]
    return " ".join(used)


fewest, _ = fill_table([1, 4, 5], 8)
print("Fewest for 0 to 8:", *fewest)
print(f"8: {stamps_for([1, 4, 5], 8)}")
print(f"7 from 4 and 6: {stamps_for([4, 6], 7)}")

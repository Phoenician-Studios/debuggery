from collections.abc import Sequence


def search(items: Sequence[int], wanted: int) -> str:
    looked = []
    low, high = 0, len(items) - 1
    while low <= high:
        middle = (low + high) // 2
        looked.append(str(items[middle]))
        if items[middle] == wanted:
            return f"looked at {' '.join(looked)}, found at {middle}"
        if items[middle] < wanted:
            low = middle + 1
        else:
            high = middle - 1
    return f"looked at {' '.join(looked)}, not there"


lockers = [3, 8, 15, 21, 34, 42]
print(f"34: {search(lockers, 34)}")
print(f"9: {search(lockers, 9)}")

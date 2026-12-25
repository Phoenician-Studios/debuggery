prices = list(range(1, 101))
deepest = 0


def total(start: int, depth: int) -> int:
    global deepest
    deepest = max(deepest, depth)
    if start == len(prices):
        return 0
    return prices[start] + total(start + 1, depth + 1)


added = total(0, 1)
print(f"Recursion: total {added}, {deepest} calls deep")

running = 0
for price in prices:
    running += price
print(f"Loop: total {running}, 1 call deep")

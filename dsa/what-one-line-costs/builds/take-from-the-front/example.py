prices = list(range(1, 101))

copied = 0
cut_total = 0
rest = prices
while rest:
    cut_total += rest[0]
    rest = rest[1:]
    copied += len(rest)
print(f"Cutting: {copied} prices copied")

total = 0
for position in range(len(prices)):
    total += prices[position]
print("Moving a position: 0 prices copied")
print(f"Same total: {str(cut_total == total).lower()}")

customers = ["Ana", "Bo", "Cy"]
orders = ["Cy", "Ana", "Cy", "Bo", "Ana"]
steps = 0

searched: dict[str, int] = {}
for customer in customers:
    for buyer in orders:
        steps += 1
        if buyer == customer:
            searched[customer] = searched.get(customer, 0) + 1
print(f"Search each time: {steps} steps")

steps = 0
counted: dict[str, int] = {}
for customer in customers:
    steps += 1
    counted[customer] = 0
for buyer in orders:
    steps += 1
    counted[buyer] += 1
print(f"Build a map first: {steps} steps")
print(f"Same answer: {str(searched == counted).lower()}")

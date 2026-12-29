items = 10

steps = 0
for _ in range(items):
    steps += 1
for _ in range(items):
    steps += 1
print(f"One after the other: {steps} steps")

steps = 0
for _ in range(items):
    for _ in range(items):
        steps += 1
print(f"One inside the other: {steps} steps")

steps = 0
for i in range(items):
    for _ in range(i + 1, items):
        steps += 1
print(f"Starting at the next one: {steps} steps")

steps = 0
for _ in range(items):
    for _day in range(7):
        steps += 1
print(f"Inner loop of 7: {steps} steps")

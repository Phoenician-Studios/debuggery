lockers = range(100)


def steps_to_find(wanted: int) -> int:
    steps = 0
    for locker in lockers:
        steps += 1
        if locker == wanted:
            break
    return steps


steps = [steps_to_find(wanted) for wanted in lockers]
print(f"Best: {min(steps)}")
print(f"Worst: {max(steps)}")
print(f"Average: {sum(steps) / len(steps)}")

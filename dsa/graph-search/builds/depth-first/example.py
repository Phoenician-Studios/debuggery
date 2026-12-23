doors = {
    "hall": ["kitchen", "stairs"],
    "kitchen": ["hall", "garden"],
    "stairs": ["hall", "attic"],
    "garden": ["kitchen", "attic"],
    "attic": ["stairs", "garden"],
    "shed": [],
}


def visit(room: str, seen: set[str], group: list[str]) -> None:
    seen.add(room)
    group.append(room)
    for other in doors[room]:
        if other not in seen:
            visit(other, seen, group)


def groups() -> list[list[str]]:
    seen: set[str] = set()
    found = []
    for room in doors:
        if room not in seen:
            group: list[str] = []
            visit(room, seen, group)
            found.append(group)
    return found


for number, group in enumerate(groups(), start=1):
    print(f"Group {number}: {', '.join(group)}")

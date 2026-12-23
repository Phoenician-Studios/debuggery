from collections import deque

doors = {
    "hall": ["kitchen", "stairs"],
    "kitchen": ["hall", "garden"],
    "stairs": ["hall", "attic"],
    "garden": ["kitchen", "attic"],
    "attic": ["stairs", "garden"],
    "shed": [],
}


def shortest_path(start: str, goal: str) -> list[str] | None:
    came_from: dict[str, str | None] = {start: None}
    queue = deque([start])
    while queue:
        room = queue.popleft()
        if room == goal:
            return path_to(goal, came_from)
        for other in doors[room]:
            if other not in came_from:
                came_from[other] = room
                queue.append(other)
    return None


def path_to(goal: str, came_from: dict[str, str | None]) -> list[str]:
    path = []
    room: str | None = goal
    while room is not None:
        path.append(room)
        room = came_from[room]
    return path[::-1]


for goal in ["attic", "shed"]:
    print(f"hall to {goal}: {', '.join(shortest_path('hall', goal) or ['no way there'])}")

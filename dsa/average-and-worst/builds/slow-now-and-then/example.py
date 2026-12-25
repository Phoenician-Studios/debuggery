from collections.abc import Callable


def copies(adds: int, grow: Callable[[int], int]) -> str:
    room, copied, most = 1, 0, 0
    for size in range(adds):
        if size == room:
            copied += size
            most = size
            room = grow(room)
    return f"{copied} copied, at most {most} in one add"


print(f"Doubling: {copies(1000, lambda room: room * 2)}")
print(f"One more each time: {copies(1000, lambda room: room + 1)}")

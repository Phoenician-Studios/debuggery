from collections.abc import Sequence
from dataclasses import dataclass
from enum import Enum, auto


@dataclass(frozen=True)
class Task:
    """`after` has the names of the tasks that have to be finished before this one can start."""

    name: str
    after: Sequence[str] = ()


class Stage(Enum):
    PLACING = auto()
    PLACED = auto()


def plan_order(tasks: Sequence[Task]) -> list[str]:
    by_name = {task.name: task for task in tasks}
    stages: dict[str, Stage] = {}
    order: list[str] = []

    # The next task to place is at the end.
    to_place = [task.name for task in reversed(tasks)]
    while to_place:
        name = to_place[-1]
        if name not in stages:
            if name not in by_name:
                raise ValueError(f"Nothing on the list is called {name}")
            stages[name] = Stage.PLACING
            for earlier in reversed(by_name[name].after):
                if stages.get(earlier) is Stage.PLACING:
                    raise ValueError(f"{earlier} ends up waiting for itself")
                to_place.append(earlier)
        else:
            to_place.pop()
            if stages[name] is Stage.PLACING:
                stages[name] = Stage.PLACED
                order.append(name)
    return order

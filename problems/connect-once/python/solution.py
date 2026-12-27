from collections.abc import Callable


def once[T](setup: Callable[[], T]) -> Callable[[], T]:
    finished: tuple[T] | None = None

    def run_once() -> T:
        nonlocal finished
        if finished is None:
            finished = (setup(),)
        return finished[0]

    return run_once

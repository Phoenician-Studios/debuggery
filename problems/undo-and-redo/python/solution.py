from collections import deque


class History[State]:
    def __init__(self, first: State, limit: int) -> None:
        self._current = first
        self._past: deque[State] = deque(maxlen=limit)
        self._future: list[State] = []

    @property
    def current(self) -> State:
        return self._current

    def change(self, state: State) -> None:
        """Add a new state after the current one."""
        self._past.append(self._current)
        self._current = state
        self._future.clear()

    def undo(self) -> None:
        """Go one step back, if there is one."""
        if self._past:
            self._future.append(self._current)
            self._current = self._past.pop()

    def redo(self) -> None:
        """Go one step forward again, if there is one."""
        if self._future:
            self._past.append(self._current)
            self._current = self._future.pop()

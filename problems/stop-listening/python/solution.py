from collections.abc import Callable
from dataclasses import dataclass

type Listener = Callable[[str], object]


@dataclass(frozen=True)
class Entry:
    listener: Listener


class Announcer:
    def __init__(self) -> None:
        self._entries: tuple[Entry, ...] = ()

    def listen(self, listener: Listener) -> Callable[[], None]:
        """Add a listener and return a function that removes it again."""
        entry = Entry(listener)
        self._entries += (entry,)

        def stop() -> None:
            self._entries = tuple(other for other in self._entries if other is not entry)

        return stop

    def announce(self, message: str) -> None:
        for entry in self._entries:
            entry.listener(message)

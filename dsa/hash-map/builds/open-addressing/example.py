from dataclasses import dataclass

REMOVED = sentinel("REMOVED")


@dataclass
class Entry[V]:
    key: str
    value: V


def bad_hash(key: str) -> int:
    return len(key)


class ProbingMap[V]:
    def __init__(self) -> None:
        self._slots: list[Entry[V] | REMOVED | None] = [None] * 8
        # Slots that aren't empty, including the ones marked as removed.
        self._used = 0

    def get(self, key: str) -> V | None:
        entry = self._slots[self._locate(key)]
        return entry.value if entry else None

    def set(self, key: str, value: V) -> None:
        existing = self._slots[self._locate(key)]
        if existing:
            existing.value = value
            return
        if self._used + 1 > len(self._slots) * 0.75:
            self._rebuild()
        self._slots[self._locate(key)] = Entry(key, value)
        self._used += 1

    def delete(self, key: str) -> None:
        index = self._locate(key)
        if self._slots[index]:
            self._slots[index] = REMOVED

    def slots(self) -> str:
        marks = {None: "-", REMOVED: "x"}
        return " ".join(
            slot.key if isinstance(slot, Entry) else marks[slot] for slot in self._slots
        )

    def _locate(self, key: str) -> int:
        """The slot that holds the key, or the empty slot where the search ended."""
        index = bad_hash(key) % len(self._slots)
        while (slot := self._slots[index]) is not None:
            if slot is not REMOVED and slot.key == key:
                break
            index = (index + 1) % len(self._slots)
        return index

    def _rebuild(self) -> None:
        entries = [slot for slot in self._slots if isinstance(slot, Entry)]
        self._slots = [None] * max(8, len(entries) * 2)
        self._used = len(entries)
        for entry in entries:
            self._slots[self._locate(entry.key)] = entry


ages = ProbingMap[int]()
ages.set("Ana", 31)
ages.set("Bea", 45)
ages.set("Cy", 28)
ages.set("Dee", 52)
print(f"Slots: {ages.slots()}")

ages.delete("Bea")
print(f"Bea removed: {ages.slots()}")
print(f"Dee is {ages.get('Dee')}")

ages.set("Eli", 19)
ages.set("Fay", 60)
ages.set("Gus", 37)
print(f"Rebuilt: {ages.slots()}")

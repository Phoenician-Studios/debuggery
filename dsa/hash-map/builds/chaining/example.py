from dataclasses import dataclass


def hash_text(key: str) -> int:
    result = 0
    for character in key:
        result = (result * 31 + ord(character)) & 0xFFFF_FFFF
    return result


@dataclass
class Entry[V]:
    key: str
    value: V


class ChainedMap[V]:
    def __init__(self) -> None:
        self._buckets: list[list[Entry[V]]] = [[] for _ in range(4)]
        self._size = 0

    def __len__(self) -> int:
        return self._size

    @property
    def bucket_count(self) -> int:
        return len(self._buckets)

    def get(self, key: str) -> V | None:
        entry = self._find(key)
        return entry.value if entry else None

    def set(self, key: str, value: V) -> None:
        existing = self._find(key)
        if existing:
            existing.value = value
            return
        if self._size + 1 > len(self._buckets) * 0.75:
            self._grow()
        self._bucket_for(key).append(Entry(key, value))
        self._size += 1

    def delete(self, key: str) -> bool:
        entry = self._find(key)
        if entry is None:
            return False
        self._bucket_for(key).remove(entry)
        self._size -= 1
        return True

    def _find(self, key: str) -> Entry[V] | None:
        return next((entry for entry in self._bucket_for(key) if entry.key == key), None)

    def _bucket_for(self, key: str) -> list[Entry[V]]:
        return self._buckets[hash_text(key) % len(self._buckets)]

    def _grow(self) -> None:
        entries = [*bucket for bucket in self._buckets]
        self._buckets = [[] for _ in range(len(self._buckets) * 2)]
        for entry in entries:
            self._bucket_for(entry.key).append(entry)


print(f"Hash of tea: {hash_text('tea')}, of eat: {hash_text('eat')}")

stock = ChainedMap[int]()
stock.set("tea", 12)
stock.set("rice", 40)
stock.set("salt", 7)
print(f"{len(stock)} entries in {stock.bucket_count} buckets")

stock.set("tea", 11)
stock.set("oats", 3)
print(f"{len(stock)} entries in {stock.bucket_count} buckets")

print(f"Tea in stock: {stock.get('tea')}")
stock.delete("tea")
print(f"Tea in stock: {stock.get('tea') or 'not found'}")

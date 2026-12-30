`sorted` returns a new list, while `list.sort` would change the one that was passed in.

The dataclass is frozen, so a meeting can be a block without being copied. When the end of a block moves, a new `TimeRange` takes its place.

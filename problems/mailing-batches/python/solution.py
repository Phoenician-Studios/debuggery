from collections.abc import Sequence


def to_batches[T](items: Sequence[T], size: int) -> list[Sequence[T]]:
    if size < 1:
        raise ValueError(f"Batch size must be a positive integer, got {size}")
    return [items[start : start + size] for start in range(0, len(items), size)]

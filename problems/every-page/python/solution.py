from collections.abc import Awaitable, Callable
from dataclasses import dataclass


@dataclass(frozen=True)
class Page[T]:
    items: list[T]
    next_cursor: int | None


async def fetch_all[T](
    fetch_page: Callable[[int | None], Awaitable[Page[T]]],
    max_pages: int,
) -> list[T]:
    items: list[T] = []
    cursor: int | None = None

    for _ in range(max_pages):
        page = await fetch_page(cursor)
        items.extend(page.items)
        if page.next_cursor is None:
            return items
        cursor = page.next_cursor
    raise RuntimeError(f"There were still more results after {max_pages} pages")

from collections import Counter
from collections.abc import Iterable


def popular_tags(tags: Iterable[str], limit: int) -> list[str]:
    counts = Counter(tags)
    most_used_first = sorted(counts, key=lambda tag: (-counts[tag], tag.casefold(), tag))
    return most_used_first[:limit]

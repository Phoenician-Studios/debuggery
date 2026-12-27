import unicodedata
from collections import Counter
from collections.abc import Iterable


def popular_tags(tags: Iterable[str], limit: int) -> list[str]:
    counts = Counter(tags)
    most_used_first = sorted(counts, key=lambda tag: (-counts[tag], plain_letters(tag), tag))
    return most_used_first[:limit]


def plain_letters(tag: str) -> str:
    """The tag in lowercase and without accents, so that é is sorted like e."""
    decomposed = unicodedata.normalize("NFD", tag.casefold())
    return "".join(letter for letter in decomposed if not unicodedata.combining(letter))

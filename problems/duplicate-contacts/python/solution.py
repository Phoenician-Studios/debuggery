from collections.abc import Iterable
from dataclasses import dataclass


@dataclass(frozen=True)
class Contact:
    name: str
    email: str


def without_duplicates(contacts: Iterable[Contact]) -> list[Contact]:
    seen: set[str] = set()
    kept: list[Contact] = []
    for contact in contacts:
        key = contact.email.strip().lower()
        if key not in seen:
            seen.add(key)
            kept.append(contact)
    return kept

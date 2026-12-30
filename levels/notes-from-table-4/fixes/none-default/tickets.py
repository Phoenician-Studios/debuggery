"""Turns what guests order into lines on the kitchen's tickets."""

from dataclasses import dataclass, field

SIDES = {
    "burger": "fries",
    "tomato soup": "bread",
}


@dataclass
class Ticket:
    table: int
    allergy: str | None = None
    lines: list[str] = field(default_factory=list)


def add_dish(ticket: Ticket, dish: str, notes: list[str] | None = None) -> None:
    """Adds a dish to the ticket, with its notes in parentheses."""
    notes = list(notes or [])
    if dish in SIDES:
        notes.append(f"with {SIDES[dish]}")
    if ticket.allergy:
        notes.append(f"no {ticket.allergy}")
    ticket.lines.append(f"{dish} ({', '.join(notes)})" if notes else dish)

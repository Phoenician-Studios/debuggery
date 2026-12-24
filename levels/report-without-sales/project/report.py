"""Builds the report that each market stall gets at the end of the day."""

from collections.abc import Iterable, Iterator
from dataclasses import dataclass


@dataclass(frozen=True)
class Sale:
    item: str
    cents: int


def euros(cents: int) -> str:
    return f"€{cents / 100:.2f}"


def paid_sales(rows: Iterable[dict[str, str]]) -> Iterator[Sale]:
    """The sales that were paid. Refunds and open orders don't count."""
    for row in rows:
        if row["status"] == "paid":
            yield Sale(row["item"], int(row["cents"]))


def daily_report(rows: Iterable[dict[str, str]]) -> list[str]:
    sales = paid_sales(rows)  # @fault
    total = sum(sale.cents for sale in sales)
    # @probe total "The total": total
    # @probe next "The next sale in sales": next(sales, "nothing left")
    lines = [f"{sale.item}: {euros(sale.cents)}" for sale in sales]
    # @probe lines "Lines for the report": lines
    if not lines:
        lines.append("No sales today")
    return [*lines, f"Total: {euros(total)}"]

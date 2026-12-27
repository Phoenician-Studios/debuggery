from collections import Counter, defaultdict
from collections.abc import Sequence
from dataclasses import dataclass


@dataclass(frozen=True)
class Sale:
    product: str
    month: str
    cents: int


@dataclass(frozen=True)
class Row:
    product: str
    amounts: list[int]


@dataclass(frozen=True)
class SalesTable:
    months: list[str]
    rows: list[Row]


def sales_table(sales: Sequence[Sale]) -> SalesTable:
    months = sorted({sale.month for sale in sales})

    by_product: defaultdict[str, Counter[str]] = defaultdict(Counter)
    for sale in sales:
        by_product[sale.product][sale.month] += sale.cents

    rows = [
        Row(product, [by_month[month] for month in months])
        for product, by_month in by_product.items()
    ]
    return SalesTable(months, rows)

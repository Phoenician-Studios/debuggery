from collections.abc import Iterable
from dataclasses import dataclass
from typing import assert_never


@dataclass(frozen=True)
class Charge:
    id: str
    amount_cents: int


@dataclass(frozen=True)
class Refund:
    charge_id: str
    amount_cents: int


@dataclass(frozen=True)
class Failure:
    id: str
    amount_cents: int
    reason: str


type PaymentEvent = Charge | Refund | Failure


@dataclass(frozen=True)
class PaymentTotals:
    received: int
    refunded: int
    failed: int


def total_payments(events: Iterable[PaymentEvent]) -> PaymentTotals:
    received = refunded = failed = 0

    for event in events:
        match event:
            case Charge(amount_cents=amount):
                received += amount
            case Refund(amount_cents=amount):
                refunded += amount
            case Failure():
                failed += 1
            case _:
                assert_never(event)
    return PaymentTotals(received, refunded, failed)

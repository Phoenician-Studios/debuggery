`PaymentEvent` is a union of three dataclasses. Each `case` checks the class of the event, and `amount_cents=amount` assigns that attribute to a variable.

`assert_never` is the exhaustiveness check. A type checker such as mypy or Pyright reports an error if an event can still get there. Python doesn't check types itself, so the check only helps if the type checker runs, for example in CI. If an unknown event gets there anyway, `assert_never` raises an `AssertionError`.

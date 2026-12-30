`PaymentEvent` is a **discriminated union**, a union in which every type has a common property with a literal type. Here, that property is `type`. Checking it narrows the union, so in the case for a failure, for example, TypeScript knows that the event has a `reason` and no `chargeId`.

The exhaustiveness check is the line `const unknownEvent: never = event`. The type `never` has no values, so the line only compiles if the cases above it have handled every type of event.

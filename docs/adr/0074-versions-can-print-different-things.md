# 0074: The versions of an example can print different things

Status: Accepted (2026-12-29)

Changes one point of [0069](0069-a-lesson-can-change-only-its-code.md): all three versions of an example print the same thing.

## Context

An example in TypeScript, Java and Python has one output, because the lesson is about an idea that belongs to no language. The lesson on ORMs is different. Its point is the SQL that a library sends, and Drizzle, Hibernate and SQLAlchemy write the same query in their own ways. Hibernate even sets columns that didn't change, which has consequences that the lesson explains.

## Decision

- An example in every language has either one output for all versions, after the last one, or an output of its own after each version. The build refuses a mix.
- It also refuses three outputs that are the same. Then the versions share one.
- Different outputs are for examples where the difference is what a reader should see. If two versions only print a number or a name in another format, change the code until they agree.
- The text has to be true whichever language is on the page. It can say what to look for, such as how many queries were sent, but doesn't quote a line that only one version prints.
- The switch changes the code and its output together.
- `pnpm lessons:check` compares each output as it is. It doesn't tidy up the SQL, so an update of a library that changes its SQL fails the check, and somebody looks at it.

We considered printing only the number of queries, which is the same in all three. Then the page would ask readers to trust it about the SQL, and that's what they came to see. We also considered quoting the SQL in the text, but nothing would notice when it's out of date.

## Consequences

- An update of one of these libraries can need a change to the lesson.
- A page about an example with three outputs says more in one language than in another, so its text needs a second look in each.

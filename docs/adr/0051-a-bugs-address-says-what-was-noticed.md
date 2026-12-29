# 0051: A bug's address says what somebody noticed, not what the bug is

Status: Accepted (2026-12-26)

Adds to [0047](0047-one-module-for-addresses-and-pages-for-topics.md).

## Context

A Level's address had its id, and most ids name the bug: `coupon-regex-global`, `unawaited-try-fallback`, `n-plus-one-summary`. That's handy in the code. But the result somebody copies after solving a bug ends with its address, so whoever they send it to reads the answer first.

Changing the ids isn't an option. Best scores, accounts and the daily counts are saved under them.

## Decision

1. Every Level has a public name, such as `every-other-coupon`, and its address has that instead of the id. The name says what somebody noticed, mostly in the words of the title. It never has the cause, a Concept or the Pattern.
2. `web/src/addresses/publicNames.ts` lists the names by id. Only `web/src/addresses/route.ts` translates between the two. Everything else in the code, and everything that's saved, keeps to the id.
3. A name that gave nothing away as an id stays the same.
4. An address with an id still opens the bug, and becomes the one with the name without a step for the Back button.
5. Bugs stay behind the `#` for now. Pages of their own come once the pages for Problems, incidents, code reviews and labs have been live for a while and we can see whether people find them.

## Consequences

- A new Level needs a line in that file. A test fails when it's missing, when two names are the same, and when a name has a word from the Level's own topics, Concepts or Pattern.
- Feedback about a bug names its page by the public name, so look up the id in that file.
- A name can still change later, but the old one would have to keep working. Links to it will be around by then.

# 0027: Learn is organized by category

Status: Accepted (2026-12-24)

Replaces the shelves of cards in [0015](0015-learn-shows-how-deep-each-part-goes.md). The rest of it still stands.

## Context

Learn was a row of shelves with a card for each subject. Data structures and algorithms had one card, seven down on a phone, under a shelf called Foundations. Nothing on the page said that arrays, hash maps or graphs were behind it, or that each one is explained in TypeScript, Java and Python. People who came for "arrays in Java" left thinking it didn't exist.

## Decision

- Learn has six categories: Languages, Data structures and algorithms, Frameworks, Databases, System design and Math.
- A category shows what's inside it. Every data structure and algorithm is a link on Learn itself, and so are the stages of a category with a single track.
- Each language leads to its lessons and to its data structures and algorithms, already in that language. Python has no track yet, so it only has the second.
- The list of data structures and algorithms has an address for each language, such as `#/dsa/java`, and a switch between them. `#/dsa` still opens it in the language somebody chose last.
- With a depth chosen, the links with nothing at that depth are dimmed. They still open.

## Consequences

- Python's data structures are listed under two categories. The search finds them once.
- A lesson about an algorithm is listed by hand in `web/src/learn/topicLinks.ts`, because its track doesn't say so.
- A new language needs a track or its own version of the data structures before it can appear under Languages.
- Learn is longer than it was on a phone. The parts of a category are visible without opening anything, which is what people were missing.

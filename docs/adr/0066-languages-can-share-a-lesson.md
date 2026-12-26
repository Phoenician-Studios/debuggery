# 0066: Languages can share a lesson

Status: Accepted (2026-12-26)

Adds to [0007](0007-other-languages-in-lessons-run-in-ci.md) and [0010](0010-one-page-per-structure-three-languages.md).

## Context

The same idea was taught three times. "Variables and types" had a lesson in TypeScript, one in Java and one in Python, each with its own explanation, and none of them mentioned the others. Somebody who followed a link to the TypeScript one had to learn an idea in a language they don't use, or go looking for another lesson with the same title. The three explanations also differed in what they covered.

The data structure pages have a switch between languages. Lessons are different in one way, though: much of the text of a lesson on the basics is about the language itself, such as `const` in TypeScript or `final` in Java.

## Decision

- Lessons in different languages can share the text that's true in all of them. It's written once, in `lessons/shared/`, with a place for each part that depends on the language. A lesson says which text it shares in `sharedText`, and its own `lesson.md` only has the parts for its language.
- A switch on the page goes from one language to another. It stays in view, and the reader stays at the section they were reading.
- Each language is still a lesson of its own, in its own Track, with its own address, title, read mark and "Explain it" question. The switch replaces the address, so Back leaves the page.
- The address decides which language the page shows. The switch also saves the language for the data structure pages, but a saved language never changes what a link to a lesson opens.
- A shared text needs all three languages. The build stops when a part is missing or has no place in the shared text, and `pnpm lessons:check` runs the examples of each language.
- A lesson that only one language needs, such as `this` in JavaScript or streams in Java, stays the way it is.

We considered one lesson with one address and the language behind a `#`, as on a data structure page. Search engines would then only see TypeScript, and nobody who searches for variables in Java would find the page. We'd also have to redirect the old addresses and decide what "read" means for somebody who had read only one of the three.

That does suit another kind of lesson, one whose text is the same in every language and only the code differs, such as recursion. Those would have one address, one read mark, and open in the saved language. We haven't built this kind yet, and it gets a record of its own when we do.

## Consequences

- What's true in every language can't drift apart any more, and a correction is made once.
- The shared text can't mention a name from the code, because `lapMeters` in Java is `lap_meters` in Python, and every sentence in it has to be true in all three languages.
- A new language means a new part for every place in every shared text, and until all of them are there the build stops.
- Changing the language downloads the other lesson's text. If that fails, the page keeps the text that's there, and links to the other lesson's own page.
- Two pages now have some of the same text. Each names its own address as the original and has its own title and description, so search engines can tell them apart.

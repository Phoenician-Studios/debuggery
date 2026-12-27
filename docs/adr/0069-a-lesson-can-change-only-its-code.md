# 0069: A lesson can change only its code with the language

Status: Accepted (2026-12-27)

Adds to [0066](0066-languages-can-share-a-lesson.md), which left this kind of lesson for later.

## Context

Lessons that share a text ([0066](0066-languages-can-share-a-lesson.md)) suit the basics, where much of what there is to say is about the language itself. Each language is then a lesson of its own.

Other ideas belong to no language. What coupling is, and why it costs time, is the same in TypeScript, Java and Python, and only the code that shows it looks different. Three lessons with the same text would be three marks to earn for reading one idea, and three pages for a search engine to choose from.

## Decision

- A lesson can have its examples in all three languages, with one text, one address and one read mark. It says so with `inEveryLanguage` in its `lesson.json`.
- Every example is a block of TypeScript, one of Java and one of Python, followed by one `output` block. All three print the same thing. `pnpm lessons:check` runs each version on the release in `web/src/languages/languages.ts`, as `pnpm dsa:check` does for the data structure pages.
- The switch is the one on the data structure pages, and it works the same way. The language goes behind a `#`, as in `/lessons/<id>#java`, and is saved for the next page. Without one in the address, the page opens in the saved language. TypeScript can be changed and run on the page, and Java and Python are there to read.
- The page that the build writes shows TypeScript. When the app then opens it in another language, the section being read stays where it is.
- The code in each language has to be what somebody who works in that language would write. If one version only makes sense as a translation of another, the lesson needs another example, or it isn't this kind of lesson.
- A lesson about services that call each other over a network stays in one language. Its code shows what goes wrong between the services, and that doesn't become clearer in three languages.

We considered a text for each language with small differences, as in 0066. For these lessons the differences would have been names from the code, and a sentence that needs one of those can usually say what the thing does instead.

## Consequences

- The text can't mention a name that's spelled differently in one of the languages, such as `lap_meters`.
- Search engines only see the TypeScript version. That's fine for an idea that people look up by its own name.
- An example costs three times the work, so this is for lessons where the code is what's being taught.
- The lessons that already exist stay the way they are. Moving one to this format is a decision for that lesson.

# 0048: A Problem's page has the task in it, and never the answer

Status: Accepted (2026-12-26)

Carries out point 5 of [0047](0047-one-module-for-addresses-and-pages-for-topics.md) for Problems.

## Context

A link to a Problem showed the home page's preview, and search engines didn't know that Problems exist. They can have pages like the lessons, with two differences. A page about something to solve must not give the answer away, also not in the parts that are folded shut. And much of what's on it depends on the player: their code so far, whether they've solved it, and how wide they like the statement.

| How the app starts on the page    | Why it's good                                           | What it costs                                                                      |
| --------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Draw the real screen in its place | The screen doesn't have to know that the build draws it | Whatever somebody selected is gone, and so is where they scrolled the statement to |
| Take over the page, as lessons do | Nothing the reader is looking at is replaced            | Each part that depends on the player has to wait for the app                       |

## Decision

1. Each Problem has a page at `/problems/<id>`. It has the title, the difficulty, the statement with its example, the starter code and the visible tests, all from the Problem's own files.
2. The app takes the page over. It shows the starter code first, and then the player's own. Buttons keep their room and stay hidden until they work.
3. `pnpm build` reads each finished page, with its links and labels, and stops when it finds the pattern's name, a search term, a line of the solution, or a sentence from the approach, the hints or the mistakes. `tools/pages/answers.ts` does the comparing.
4. Some Problems ask for a function that's named after the pattern, such as `debounce`. Those words are listed by hand in `tools/pages/neededWords.ts`, and the build also stops when one is no longer needed.
5. A small script in `index.html` sets the width of the statement before the page is drawn.

## Consequences

- Rewriting a statement changes the page, its description and its preview by itself.
- The check compares words, so it can't see an answer that somebody describes in new ones. That still takes a reader.
- Previous, Next and the list load a page now. Drafts and solved Problems were always in the browser's storage, so nothing is lost on the way.
- The browser still downloads the solution with the rest of the Problem, in a script. It's not on the page until the player opens it.
- On a phone 320 px wide, the statement of two solved Problems moves up a line when the app arrives, because the pattern's name is shorter than "a pattern to spot".

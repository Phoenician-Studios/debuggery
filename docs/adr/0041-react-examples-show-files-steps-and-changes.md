# 0041: React examples show component files, the steps on the page and what changes

Status: Accepted (2026-12-24)

Changes the last consequence of [0040](0040-java-examples-can-have-several-files.md).

## Context

A React example was one block with the components, a call of `render`, the clicks and the `console.log` calls that proved the point. A reader had to know Testing Library to follow a lesson on state, and nobody writes a component and its test page in one file. The result was a line or two, such as `1` and `4`, that said nothing about the page.

Many lessons also show a mistake and then its fix. The second version repeated the whole program, and the reader had to find the difference.

## Decision

- The React and Angular tracks can lay out an example like a project, as Java and Spring Boot do. Each component is in a file of its own. A `hidden` block opens the page and uses it, and a `hidden` block with a name, such as `hidden api.ts`, is a file that the others import and the page leaves out.
- The result lists what a visitor does, one step at a time, with what the code logged, the requests it sent and what the page shows after it. The helpers in `tools/lessons/support/page` take the steps and print them. The clock stands still between steps, so the output doesn't depend on how fast the computer is.
- A `diff` block after an example changes one of its files. CI makes the change, runs the same steps again and compares the new result.
- An example can import a file that an earlier one in the same lesson has, so no file is shown twice.
- A lesson about testing shows the test file, and Vitest runs it. The result has a line for each test.
- CI runs the rules of `eslint-plugin-react-hooks` over the React examples. An example that a `diff` corrects right after it may break them.

## Consequences

- A reader sees components the way a project has them, and what a visitor would see. The testing library appears only in the lesson about it.
- A change is a few marked lines instead of a second program.
- The complete program is in the repository, but no longer all on the page. The hidden code has to stay simple, and the text says what an imported function does when it isn't shown.
- The Angular lessons get this layout when they're rewritten. Until then, and in the other tracks, an example stays in one block.

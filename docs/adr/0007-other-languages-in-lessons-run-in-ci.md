# 0007: Lessons in other languages show code that CI ran

Status: Accepted (2026-12-23)

## Context

Lessons began with JavaScript and TypeScript, whose examples the player can change and run ([0005](0005-player-code-runs-in-the-browser.md)). Clement also wants lessons on Java, Spring Boot, React and Angular. Java can't run in a browser without a large runtime, Spring Boot can't at all, and a server that runs players' code costs money and needs a sandbox. React and Angular could run in the browser, but the Runner has no page to draw on, and adding one means a sandboxed frame and a download of each framework.

## Decision

- Lessons belong to a track. Only the JavaScript and TypeScript track has examples to edit and run. The others show code to read, with its output underneath.
- An example is a complete program, and what's shown as its output is what it printed. `pnpm lessons:check` runs every one: Java and Spring Boot on a real JDK, React and Angular in Node with jsdom, after type-checking them with their own compilers. CI fails if any output differs.
- Lessons use the latest stable release of each language and framework. That's separate from the Levels, whose projects each name their own version.
- Coding problems stay in JavaScript and TypeScript.

## Consequences

- A lesson can't show code that doesn't compile, or claim a result that isn't true, in any language.
- There's still no server and nothing new for the player to download, apart from the colouring of Java code.
- The Lesson examples need Angular's packages, Maven and a JDK in CI, but none of them end up on the site.
- An example can't depend on how long something takes, because a slow machine has to print the same thing. Where a lesson needs a slow answer, the example sends the answer by hand.
- Making React examples editable later is possible. It needs a frame to draw in, and that decision gets a record of its own.

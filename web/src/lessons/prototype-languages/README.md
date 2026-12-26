# Prototype: one lesson, any language

Throwaway code. It answers one question: what should a lesson look like when the reader can switch between TypeScript, Java and Python?

Run it with `pnpm prototype:languages`, then use the bar at the bottom of the page.

- **A, one switch for the page.** The switch stays in view, and the whole lesson is in one language.
- **B, a switch on every example.** The idea is told once. Everything about a language is on a card with its code.
- **C, next to one you know.** Two languages side by side, for somebody who already knows one of them.

There are two lessons. In "Variables and types" the rules differ per language, so each has text of its own. In "Recursion" the idea is the same, so little more than the code changes. It's shorter than the real one.

`content/<lesson>/shared.md` holds what's true in every language. An `in-language` block names a part that each language's file has under a heading of the same name. The build stops when one is missing.

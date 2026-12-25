# 0040: A Java or Spring example can show the files of a project

Status: Accepted (2026-12-24)

## Context

Lesson examples outside the browser are complete programs that CI runs ([0007](0007-other-languages-in-lessons-run-in-ci.md)). For Spring Boot, that put everything in one block: a controller, its service, the application class, a port on localhost and the client that called it. Nobody lays out an application like that, and a reader couldn't tell which part was the lesson and which part only made the example run.

## Decision

- An example in the Java and Spring Boot tracks can have several files. Each has a block of its own, marked with its name, such as `java TrailController.java`, and the page shows them one under the other, with their imports folded.
- Each class is in a file of its own and written as it would be in a good production project: public classes, dependencies through the constructor, private fields.
- Code that only starts the application, fills the database or makes the calls goes in a block called `hidden`. CI compiles and runs it with the other files, and the build leaves it out of the page. If the shown files use a class that's in there, the text or its name has to make clear what it does.
- Under the files, the page shows the result: the outcome of each test, or each call with what it returned or threw. `Requests` and `Calls` in `tools/lessons/support/spring/callers` make the calls and print them.
- Short programs about the language itself stay in one block, with a `main` method.

## Consequences

- A reader sees the code they would write at work, and what happens when it's called.
- The rule from 0007 still holds: the result is what CI printed. The complete program is in the repository, but no longer all on the page.
- The examples take more lines. Folding the imports keeps them out of the way, and a reader can still open them.
- The other tracks refuse an example with several files until one of them needs it.

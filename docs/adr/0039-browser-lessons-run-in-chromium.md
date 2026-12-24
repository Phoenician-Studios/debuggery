# 0039: Lesson examples about HTML and CSS run in Chromium

Status: Accepted (2026-12-24)

## Context

Lessons show the output that CI really got ([0007](0007-other-languages-in-lessons-run-in-ci.md)). React and Angular examples run in Node with jsdom, which has elements and events but never lays out a page. There, every width is 0 and nothing is in front of anything else, so an example about the box model, flexbox or `z-index` can't show a true result.

## Decision

- The track "HTML, CSS and the browser" has a checker of its own. It type-checks the examples and runs each one on an empty page in Chromium, through the Playwright that already plays the built site.
- The examples stay code to read, with the output underneath, like those of the other tracks that CI runs.
- They use only what the browser has: no imports, and nothing that depends on a font or on how long something takes.

## Consequences

- What a lesson says about a layout is measured. A wrong idea fails CI.
- The `lessons` job in CI downloads Chromium, which takes it about half a minute longer. `pnpm lessons:check browser` needs `pnpm test:browser:setup` once.
- It's one browser. Where browsers differ, the lesson has to say so in words.

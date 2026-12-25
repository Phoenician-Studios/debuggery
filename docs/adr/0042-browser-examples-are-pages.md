# 0042: Examples about HTML and CSS are pages, and their results are measured

Status: Accepted (2026-12-24)

Changes how the examples of [0039](0039-browser-lessons-run-in-chromium.md) are written. They still run in Chromium.

## Context

An example about HTML or CSS was a script that wrote a page into `document.body.innerHTML`, set styles from a string and logged a number. The HTML and the CSS, which the lesson was about, sat inside quotes without colors, and nobody builds a page that way. The result was a line such as `flexbox: 250, 250, 500`, and the reader had to work out which card was where.

## Decision

- An example about HTML or CSS shows an HTML file, a stylesheet and, where it needs one, a script. Each block has the file's name after its language, such as `css park.css`, and its own colors. An example that is only about JavaScript stays in one block.
- A page shows what's inside the `<body>`. An example about something in the `<head>` shows the whole file.
- A `ts hidden` block opens the page, uses it and says what to measure, with the functions in `tools/lessons/support/page/browser.ts`. The steps print in the same form as those of the React lessons ([0041](0041-react-examples-show-files-steps-and-changes.md)).
- A result is read from the page after each step, with the label that says what it is: a width from the element's box, what's in front from the element that Chromium finds at that point, and what a screen reader gets from the accessibility tree. Nothing is calculated from the CSS.
- When a number depends on the width of the window, the first step says how wide it is. If it depends on a default margin, the stylesheet on the page sets that margin. There are no hidden styles.
- A mistake and its fix are an example and a `diff` block, and CI runs both.

## Consequences

- A reader sees the files a project has, and a result such as `Row 2: Crane (500 pixels)` that says what happened on the page.
- The checker clicks, types and resizes like a visitor, so a lesson can show what happens without a mouse.
- The parsers that color HTML and CSS are used by the build only. A visitor doesn't download them.
- The lessons describe a page in words and numbers. A reader who wants to see it has to try the files in a browser.

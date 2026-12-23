# 0005: Code the player writes runs in their own browser

Status: Accepted (2026-12-23)

## Context

Players should be able to practise writing code as well as finding bugs, in JavaScript and TypeScript, and the site has to stay on free hosting. [0001](0001-levels-run-in-ci-not-the-browser.md) says nothing runs in the player's browser, because Levels include Java and because Recordings have to show what really happened. Neither reason applies to TypeScript that the player is writing right now.

## Decision

- Problems and the examples in Lessons run in a Web Worker in the player's browser. Recordings still come from CI, as 0001 says.
- The Runner takes a small project (source files and the files to start from), not a single function, so Bug Hunt's JavaScript and TypeScript Levels can use it later.
- Tests are ordinary `node:test` files. The Runner has its own small versions of `node:test` and `node:assert/strict`, and CI runs the same files in Node, so the two have to agree.
- Sucrase removes the types and rewrites the imports. It's much smaller than the TypeScript compiler. It doesn't check types.
- A run is stopped after five seconds by ending its Worker, which is the only thing that stops an endless loop.

## Consequences

- There's no server to pay for or to protect, and nothing the player writes leaves their browser.
- The code runs with the site's origin. It can't touch the page or `localStorage`, but it can make requests as the site. That's fine while players only run what they typed themselves. **Before the site can open someone else's code, from a link for example, the Runner has to move to a separate origin or a sandboxed frame.** The same goes for sign-in (DEB-29): the session has to be safe from a script on this origin, so the Worker's script needs a policy of its own with `connect-src 'none'`. It's built as a separate file, `/assets/worker-<hash>.js`, so a header rule can target it.
- The content security policy (DEB-17) has to allow `worker-src 'self'`, and `script-src 'self' 'unsafe-eval'` for the Worker's own script, because that's how the compiled code starts. The page doesn't need `'unsafe-eval'`. Its editor adds a style element, so the page needs `style-src 'self' 'unsafe-inline'` or a nonce.
- The Runner doesn't report type errors. On the Problems page, TypeScript's own compiler does (DEB-51), in a second Worker that never runs the player's code. They don't stop the tests.
- A project can't import packages, and can't use Node features beyond those two modules. Of today's Levels, only `delivery-date-utc` needs more: its tests switch time zones through `process.env.TZ`, which a browser can't do. It stays with Fix options and the Workbench.

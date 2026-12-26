# 0044: Plain addresses lead to their section, and the rest answer 404

Status: Accepted (2026-12-26)

## Context

Only the home page and the lessons have an address that the server can see. Everything else is behind `#/`, so someone who typed debuggery.io/problems got "Page not found".

The server didn't know that. It answered every address with the home page and status 200, and the app worked out the rest. Search engines, link checkers and monitors took each wrong address for a real page, and a missing script came back as HTML. [0037](0037-lessons-have-pages-of-their-own.md) accepted this and asked search engines to skip the page, which only works for the ones that run scripts.

## Decision

1. `web/public/_redirects` leads the address of each section, such as `/problems`, to its page behind the `#`. Cloudflare reads that file and answers without running the Worker.
2. The redirects are temporary (302). Browsers remember a permanent one, and a section may get a page of its own later.
3. Any other address gets status 404 and `404.html`. The build draws it with the app's own components, like the lessons, so it can be read without scripts. The app draws it again instead of taking it over, because its links depend on the address.
4. A single bug, incident, Problem or lab gets no plain address yet. A redirect would answer for ones that don't exist as well, and giving them pages of their own is a separate decision.

## Consequences

- This replaces what 0037 says about addresses that don't exist. The rest of 0037 stands.
- A new section needs a line in `_redirects`. A test fails when one from the menu is missing, or when a line leads nowhere.
- `pnpm dev` and `vite preview` know neither the redirects nor the 404. Use `pnpm preview:api` to try them.
- `/#/nowhere` is still the home page to the server, so it answers 200. Search engines leave out what comes after the `#`.

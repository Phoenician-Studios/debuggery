# 0001: Levels run in CI, not in the player's browser

Status: Accepted (2026-12-21)

## Context

Bug Hunt needs to show players what a program really did (Probes) and to prove that a fix works. Running player-facing code live would mean either a server that runs strangers' code, which costs money and needs a sandbox, or a language runtime in the browser, which rules out Java and Spring Boot. Clement wants Spring Boot covered, because almost no coding game covers backend frameworks.

## Decision

Each Level's real code runs once in CI, on a real JVM or Node. CI checks that the bug reproduces, that the correct Fix option passes the Visible and Hidden tests, and that every other Fix option still fails. It records every Probe's Hits into a Recording. The browser only plays Recordings back. CI fails if a committed Recording is out of date.

## Consequences

- Any language works from day one, at no running cost and with nothing to sandbox.
- What a Probe shows is what the code actually did, never hand-written.
- In the browser the player picks a fix rather than typing one. Typing your own fix happens in the Workbench (0002).

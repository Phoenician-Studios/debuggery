# 0002: Every Level is playable in Quick mode and the Workbench

Status: Accepted (2026-12-21)

## Context

Debuggery has to be useful to working developers: for practising judgement, best practices and a language, and for preparing for live-coding interviews, where you are handed a real codebase, asked to find bugs and add a feature. Picking a fix from options (0001) trains diagnosis but not writing the fix.

## Decision

Every Level is a small runnable project. It can be played two ways:

- **Quick mode**, in the browser: Probes, name the Fault, pick a Fix option.
- **Workbench**, in your own editor: start the Level from the command line with a timer, write the fix and a regression test, then check it against the Visible and Hidden tests and compare with the Reference fix.

A Level is written once and serves both.

## Consequences

- Hidden tests must catch fixes that only special-case the Visible test, and where it matters, fixes that work but are bad practice.
- Workbench needs Java 21 and Maven for Spring Boot Levels, and Node for JavaScript Levels, on the player's machine.

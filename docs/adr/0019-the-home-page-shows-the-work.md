# 0019: The home page shows the work

Status: Accepted (2026-12-24)

Replaces what [0014](0014-a-home-page-before-the-map.md) says about the contents of the home page. That there is one, and where it is, stays.

## Context

The home page explained in three long sections what makes Debuggery different, and most of what it showed was easy. An experienced engineer had to scroll past it to find out that there was anything hard here.

## Decision

- The page shows things to do instead of describing them: the tiny bug from before, all the log lines of one order from an Incident, and two runs of the ticket sale side by side.
- There are two ways to start at the top, an easy bug and a hard Incident. Nobody has to say how experienced they are.
- The four ways in have the names and drawings the menu uses.
- The log lines and results are copied into the page, because the recording and the engine behind them are too large to download here. A test loads the recording, runs both designs again and compares.
- Neither preview says what to look for. The Incident and the Blueprint are still there to be solved.

## Consequences

- When the ticket sale's engine or that Incident changes, the test fails until the copy on the home page is updated.
- Nothing on the page explains how Bug Hunt works any more. The Bug Hunt page does.

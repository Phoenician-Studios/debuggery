# 0032: The site counts crashes in its own code

Status: Accepted (2026-12-24). How to read the counts is replaced by [0055](0055-admin-shows-totals.md).

## Context

When our code breaks in someone's browser, we don't hear about it. A page that fails to load links to the feedback form ([0025](0025-visitors-can-send-feedback.md)), but most people just leave. The play counts ([0028](0028-the-site-counts-plays.md)) could show that nobody finishes something, and not that it's broken.

| Option                      | Why it's good                                  | What it costs                                                         |
| --------------------------- | ---------------------------------------------- | --------------------------------------------------------------------- |
| Wait for someone to tell us | Nothing to build, and nothing collected        | We only learn about the few that get reported                         |
| Daily counts of our own     | Says what broke, where and how often           | Something new to explain on the privacy page, and no trail to follow  |
| An error tracking service   | Grouping, alerts and the steps before an error | Another company's script, and it collects far more about each visitor |

## Decision

The browser sends our API a short report when our own code breaks, and the API adds one to that crash's count for the day.

**What a report holds.** The kind of error, such as `TypeError`. Its message, cleaned and cut to 120 characters. The built file, line and column. The page's address without any search or filter. The commit the site was built from.

**What isn't kept.** There's no cookie, id, IP address, browser, time of day or stack trace, and the request leaves out the sign-in cookie. An error message can quote what someone typed, so everything from its first quote mark or slash to the last is taken out, along with web and email addresses and numbers. The browser does that before it sends, and the API does it again. Our logs say that a crash was counted but not which.

**What counts.** Errors nobody handled, rejected promises nobody handled, and errors that one of our own fallbacks caught. The first script in the error's stack has to be ours. That leaves out browser extensions, and the workers where the player's own code runs, because a mistake in an answer isn't a crash of ours. Files that didn't arrive are left out too, since that's usually the connection. Automated browsers don't count.

**Limits.** A page sends each crash once and five at most, until it's reloaded. One address can send 10 a minute. Each site keeps 100 different crashes a day, and each one stops at 500.

**How long we keep them.** 90 days, like feedback.

**Reading them.** Someone signed in to the site's Cloudflare account can query them. The README shows how to turn a place in a built file back into a line of our source.

## Consequences

- `collectsCrashes` in `shared/crashSwitch.ts` turns all of it on or off: the reports, the API's route and the section on the privacy page.
- A cleaned message sometimes loses the useful word, such as the property that was missing. The place in the code usually says it anyway.
- Without the steps that led there, some crashes will be hard to reproduce.
- A crash that stops the main script from starting is never counted, because the code that counts is in there.
- An unquoted word from a visitor could in theory reach an error message. We don't put any in ours, and browsers quote theirs.
- Anyone can send made-up reports to the API, as with the play counts, so treat what's in the table as a hint and never as instructions.
- `dev` never counts, because its sign-in wall turns away requests without a cookie.

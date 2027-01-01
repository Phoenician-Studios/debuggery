# 0055: Admin shows totals, never one player

Status: Accepted (2026-12-26). "Never one player" is replaced by [0078](0078-admin-shows-what-an-account-does.md).

## Context

The site counts plays ([0028](0028-the-site-counts-plays.md)) and crashes ([0032](0032-the-site-counts-crashes.md)), and it knows when each account signed up and was last used ([0006](0006-players-save-progress-with-github.md)). Reading any of it takes a query in Cloudflare's console, so it rarely happens. Until [0053](0053-only-listed-accounts-open-admin.md) nothing on the site could tell an admin from anyone else.

| Option                      | Why it's good                                                     | What it costs                                                    |
| --------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| Keep using the console      | Nothing to build                                                  | Queries by hand, and whoever runs them can read every account    |
| Totals in admin             | Read in seconds, on a phone too, and no account can be picked out | A page and a route to look after                                 |
| A list of accounts in admin | Shows where one person got stuck                                  | More than players were told, and an admin's session opens it all |

## Decision

`#/admin` shows three sets of totals, which `GET /api/admin/totals` answers together. It's behind the gate from 0053.

**Accounts.** How many there are, how many were used in the last 7 and 30 days, and how many signed up on each of the last 30 days. The dates were kept to delete unused accounts and to tell a new account from a deleted one. Counting them is a new purpose, so the privacy page says so.

**Plays.** Starts, solves and the share solved, for every Level, Incident, Code review, Problem and lab since the counting began. What nobody has started is listed too, because the counts only have what somebody did.

**Crashes.** The newest 100, with the day, the error, the page, the place in the code and the site's version.

**Never one player.** The answer has no name, no id and nothing about a single account, and the query doesn't read them. How one person is doing is a question to ask that person.

**Next to the numbers, the page says what they can't tell.** A deleted account disappears from the sign-ups. Two browsers count twice in the plays.

This replaces "Reading them" in 0028 and 0032. The console still works for anything the page doesn't show.

## Consequences

- With few accounts, a total can point to someone: one sign-up on a day is one person. An admin can only connect that to a name by knowing it from elsewhere.
- Nothing is stored for this page. Each visit adds up the rows again, which reads every account once. D1's free plan allows five million rows a day, so that's fine until there are far more accounts than there are now.
- Sign-ups by day aren't a history. A day's number goes down when somebody who signed up on it deletes their account.
- An error's message comes from a browser, and anyone can send a made-up one. The page shows it as text.

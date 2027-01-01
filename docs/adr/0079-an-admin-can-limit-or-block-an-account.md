# 0079: An admin can limit or block an account

Status: Accepted (2027-01-01)

Changes what stays after an account is deleted in [0006](0006-players-save-progress-with-github.md), for accounts that were limited or blocked.

## Context

Admin shows what an account does ([0078](0078-admin-shows-what-an-account-does.md)). When that shows somebody misusing the site, there has to be something we can do that stops them and nobody else. Until now it was deleting their row in the database, and the next sign-in made a new one.

## Decision

An account has a **standing**, which an admin sets on the account's page:

| Standing    | What it can do                                                                                                   |
| ----------- | ---------------------------------------------------------------------------------------------------------------- |
| `active`    | Everything. Every account starts like this                                                                       |
| `read-only` | Play, and see and reset what was saved before. Nothing new is saved, and it can't change its name or avatar      |
| `blocked`   | Read, sign out, sign out everywhere and delete itself. The page shows a bug's report and not the code to work on |

**The server decides, on every request.** The standing comes with the session, so it takes no extra query and counts from the account's next request in every browser. Each route for players names the standings it's open to. A route that forgets doesn't compile.

**Deleting the account doesn't lift it.** When a limited or blocked account is deleted, its standing moves to a table of its own for one year, and the account gets it back if it signs in again. The row doesn't say whose it was. Its key is an HMAC of the provider and the account's id, with the client secret that the site already has from that provider. A plain hash wouldn't do, because GitHub's ids are short numbers that somebody could try one after the other.

**The player is told.** Every page says which of the two it is, that it's because of how the account was used, and that they can write to us through the feedback form. We don't pretend that something is broken.

**Who did it, and when**, is on the account's page, because there can be more than one admin.

**Accounts on the list of admins can't be limited.** A wrong click could otherwise lock everybody out. Somebody has to take the account off the list first ([0053](0053-only-listed-accounts-open-admin.md)).

We considered deciding it automatically, from the number of refused requests. A page that stayed open while the site changed also sends some, so a person looks first.

## Consequences

- It slows somebody down and doesn't keep them out. The same person can have an account with GitHub and another with Google, or make a new one.
- Once a provider's client secret changes, the site can't recognize the accounts that were deleted before. Whoever changes it has to know that those limits are gone. Accounts that weren't deleted keep theirs.
- An account that nobody uses for two years is deleted by the daily clean-up, and its standing with it.
- A page that was open when its account became read-only says so after the next load. Nothing is saved in the meantime.

# 0053: Only the accounts on a list can open admin

Status: Accepted (2026-12-26)

## Context

`#/admin` opened for anyone who knew the address. That was harmless while it only had the test of the map. Feedback, play counts and support tickets are meant to be read there next, and [0025](0025-visitors-can-send-feedback.md) and [0028](0028-the-site-counts-plays.md) keep them out of the API because nothing on the site can tell its owner from anyone else.

| Option                           | Why it's good                                        | What it costs                                                            |
| -------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------ |
| A list in a secret               | Changed in Cloudflare, and not in this public repo   | Someone has to look up an account's id                                   |
| A mark on the player's row       | Could be changed from a page of ours one day         | Deleting the account loses it, and a mistake in one query makes an admin |
| Cloudflare Access in front of it | Nothing to build, and it already guards the dev site | A second sign-in, and the page's address is behind a `#` it can't see    |

## Decision

**Who is an admin.** The Worker has a secret called `ADMINS`, such as `github:1234, google:5678`. Each entry is a sign-in provider and the id that provider gives the account. A username isn't enough, because it can be given up and taken by somebody else. Neither is our own player id, which for Google is made up again when an account is deleted and comes back ([0043](0043-players-can-sign-in-with-google.md)).

**When the list is wrong, nobody is an admin.** That goes for a missing or empty list, and for one with a single entry that can't be read. The alternative is to skip the bad entry, and then a typo goes unnoticed. The log says which entry it was by its place on the list, and never what was in it.

**One gate for every address.** Whatever starts with `/api/admin` passes the gate before the API looks at which routes there are. A route added later is behind it without anyone having to remember that. The list and the session are read on each request, so someone taken off the list is refused from their next one.

**Everyone else gets a 404.** It's the same answer as for an address that doesn't exist, whatever the method. The page asks `GET /api/admin` before it shows anything, and shows "Page not found" to anyone who's turned away.

**A change also has to come from our own page.** It gets the origin check that every other change has. A `GET` doesn't, because browsers don't send `Origin` with one from the same site. It never changes anything, and another site can't read the answer.

## Consequences

- The address is in this public repo, so the 404 doesn't hide that admin exists. It keeps the answer from saying who is an admin, or what's behind the gate.
- When the API can't be reached, the page says that it didn't load, to everyone. It can't know who's asking.
- An admin's session is worth more than a player's. Its cookie can't be read by scripts, and code that players write can't make requests ([0006](0006-players-save-progress-with-github.md)).
- An admin who uses both GitHub and Google needs an entry for each.
- Nobody can sign in on dev, so admin can't be opened there. The browser tests open it on a local build.

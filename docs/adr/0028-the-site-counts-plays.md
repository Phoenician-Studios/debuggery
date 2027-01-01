# 0028: The site counts how often things are started and solved

Status: Accepted (2026-12-23). How to read the counts is replaced by [0055](0055-admin-shows-totals.md). [0078](0078-admin-shows-what-an-account-does.md) keeps more for an account, and since [0080](0080-playing-takes-an-account.md) only accounts are counted.

## Context

People have been given the address, and we can't tell whether they play. Cloudflare's visit counts ([0011](0011-cloudflare-counts-visits.md)) cover the site as a whole, because every page looks like `/` to it. Accounts ([0006](0006-players-save-progress-with-github.md)) only hold what signed-in players solved, never what they gave up on.

| Option                      | Why it's good                                    | What it costs                                          |
| --------------------------- | ------------------------------------------------ | ------------------------------------------------------ |
| Ask the people who tried it | Tells us why, not only how many                  | Only reaches people we know                            |
| Daily totals of our own     | Shows which ones people finish, and names no one | A request when something is started or solved          |
| A hosted analytics service  | Funnels and charts without building them         | Another company's script, and a trail for each visitor |

## Decision

The API keeps one row per item and day with two numbers, starts and solves. An item is a Level, an Incident, a Problem or a lab.

**What counts.** A start is the first real action, not opening the page: the first Probe or line picked in a Level, the first pin, hint, note or line in an Incident, the first edit in a Problem, and the first Run in a lab. A browser counts each item once for a start and once for a solve, and remembers that in its own storage, so reloading or playing again adds nothing. Practice without a score counts too. Solves divided by starts is then the share of browsers that finished.

**What isn't kept.** There's no cookie, id, address, time of day or order of events. The request leaves out the sign-in cookie, and our logs say that a play was counted but not of what.

**Limits.** One address can send 20 a minute. An item stops at 500 starts and 500 solves a day, so a script can only add so much, and a day that reads 500 is easy to spot. The API only accepts ids the site has. Automated browsers don't count, which keeps our own checks out.

**Reading them.** There's no page and no way to read the numbers through the API, because nothing on the site can tell its owner from anyone else yet. Someone signed in to the site's Cloudflare account can query them.

**How long we keep them.** For good. They're totals, with nothing in them about a person.

## Consequences

- Two browsers look like two people, and someone who clears their storage counts again.
- The numbers don't say how one person is doing. That takes an account, or asking them.
- If the request is blocked or fails, that play is never counted, and the page works the same.
- Someone determined can still skew a number. We can't stop that without identifying visitors, so we read the counts as a hint.
- This doesn't tell us about crashes in someone's browser.
- It costs nothing on Cloudflare's free plan at the traffic we have. Each play is one request and one row written.
- Renaming an item starts its count again.

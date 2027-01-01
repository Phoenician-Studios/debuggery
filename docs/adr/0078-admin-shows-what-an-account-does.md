# 0078: Admin shows what an account does

Status: Accepted (2026-12-31). Visitors have no plays to count since [0080](0080-playing-takes-an-account.md).

Replaces "Never one player" in [0055](0055-admin-shows-totals.md), and for signed-in players "What isn't kept" in [0028](0028-the-site-counts-plays.md).

## Context

The site runs code that people write, in their own browser, and its API takes what their browser sends. If somebody tries to misuse that, totals don't help: they can say that something odd is going on, and not who to stop. Until now we kept nothing that would tell us, on purpose.

| Option                                | Why it's good                                    | What it costs                                                        |
| ------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------- |
| Keep to totals                        | Nothing new to store or explain                  | When something goes wrong, nobody can tell who did it                |
| Put accounts in the request logs      | Nothing to build                                 | Cloudflare keeps them for days, and anybody's whole visit is in them |
| Keep a few facts about each account   | Answers the question, and we choose what's in it | New personal data, a page to look after and a promise to change      |
| Keep the code that people run as well | Would show an attack itself                      | People's own writing, and code that fails is what most answers are   |

## Decision

We keep two things about an account for 90 days, in the same database as its progress:

- **What it started and solved, and when**: the first time for each Level, Incident, Code review, Problem and lab. It comes with the request that counts a Play, which now says who is signed in.
- **Refused requests**: how many of its requests the API turned down each day, and why. The reasons are too many in a minute ([0077](0077-every-call-to-the-api-has-a-limit.md)), too large, in a shape our pages don't send, or naming something the site doesn't have. We count the last three because our own pages don't send them, so somebody who keeps doing it is calling the API without them.

`#/admin/accounts` lists the accounts, those with refused requests in the last 7 days first. Each has a page with both. They're behind the gate from [0053](0053-only-listed-accounts-open-admin.md).

**What isn't kept.** No code, notes or answers, no IP address, no pages visited and no Lessons read. Admin doesn't show the name a player chose either, which only they can see ([0054](0054-players-choose-a-name-and-an-avatar.md)). The logs still don't say who sent a request.

**Visitors stay anonymous.** Without an account, a Play only adds to the daily totals, as before.

**Players are told first.** The privacy page says all of it from the same release on, with the date it changed.

## Consequences

- It goes with the account when that's deleted, like everything else in [0006](0006-players-save-progress-with-github.md).
- A refused request isn't proof. A page that stayed open while the site changed can send a few. It takes a person to look and decide.
- A browser sends each Play once. Somebody who solved something before signing in, or has two accounts in one browser, has gaps in the list.
- The count of refused requests stops at 1,000 a day for each reason, and then nothing is written anymore. A flood can't fill the database through it.
- The list reads every account each time it opens. That's fine for thousands, and it shows at most 200.

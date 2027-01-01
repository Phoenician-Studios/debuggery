# 0080: Playing takes an account

Status: Accepted (2027-01-01)

Replaces "Signing in is optional" in [0006](0006-players-save-progress-with-github.md), the limit for plays from one address in [0028](0028-the-site-counts-plays.md), and the invitation to sign in, which is point 6 of [0061](0061-every-finished-page-has-a-next-step.md).

## Context

When somebody misuses the site, we want to notice it, know which account it was, and be able to stop that account. Admin shows what an account does ([0078](0078-admin-shows-what-an-account-does.md)), and can limit or block it ([0079](0079-an-admin-can-limit-or-block-an-account.md)). Neither says anything about somebody who plays without one.

Lessons are something else. There's nothing to misuse in reading, and search engines are how people find them.

| Option                                | Why it's good                                         | What it costs                                                      |
| ------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------ |
| Everything behind an account          | One rule, easy to explain                             | Search engines lose the lessons, and nobody can see what this is   |
| The first bug free, the rest behind   | People can try it before they decide                  | What's free can be misused like the rest, and two rules to explain |
| Whatever can be played, and no lesson | Covers what can be misused, and a lesson stays a link | A visitor meets the question on the first bug they open            |

We chose the last one.

## Decision

**An account is needed for anything with code to run or something to solve:** the work on a Level, an Incident, a Code review, a Problem or a lab, and changing and running the examples in Lessons and on the data structure pages.

**Everything else stays open:** the Lessons with their code, output and drawings, the map and the lists, Interview practice, and the tiny bug on the home page.

1. **The brief stays on the page.** A visitor reads what the thing is about, and the ways to sign in are where the work would be. Signing in leads back to that page. There's no dialog in the way.
2. **Signing in the first time creates the account**, and the text says so. What the browser has from before is added to it, as it always was.
3. **When the API can't be reached, everybody can play.** A fault of ours shouldn't lock out people who have an account. For the moment until it answers, the work is there too.
4. **Work that somebody has started on stays.** That's so when their session ends, and when the API takes more than five seconds to answer. The page asks when they go to the next one.
5. **Plays are only taken from accounts**, so the limit for each account is the one that counts. The daily totals go on.
6. **It's a switch.** With `PLAY_NEEDS_ACCOUNT` set to anything but `yes`, everybody can play again. A site where nobody can sign in, such as dev, never asks.

The pages are still static files, so the page decides what it offers and the API decides what it accepts.

## Consequences

- Fewer people will try the site. The daily totals in admin show how many, and the switch takes it back without a new release.
- We hold personal data about everybody who plays, and not only about those who wanted their progress saved. The privacy page says what we keep and for how long.
- If GitHub or Google has an outage, its players can't sign in again. Whoever is signed in already doesn't notice.
- The totals before and after this can't be compared. Before, a browser counted. Now it's a browser with an account.
- Nothing invites a player to sign in after solving a few things anymore, because they have.

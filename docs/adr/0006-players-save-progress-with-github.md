# 0006: Players can sign in with GitHub to save their progress

Status: Accepted (2026-12-22). The policy for the script that runs players' code is replaced by [0077](0077-every-call-to-the-api-has-a-limit.md), what stays of a deleted account is changed by [0079](0079-an-admin-can-limit-or-block-an-account.md), and playing takes an account since [0080](0080-playing-takes-an-account.md).

## Context

Progress lives in the browser, separately for each address. It doesn't follow a player to another device, and clearing the browser's data loses it. Saving it anywhere else means running a server and knowing whose progress it is, and until now the site had neither.

We compared three ways:

| Option                  | Why it's good                                              | What it costs                                      |
| ----------------------- | ---------------------------------------------------------- | -------------------------------------------------- |
| Sign in with GitHub     | Most players will have an account, and we hold no password | A server, a cookie and some personal data          |
| A private save code     | No account and nothing personal stored                     | Anyone who loses the code loses their progress     |
| A file to save and load | No server                                                  | Moving between devices is a manual step every time |

We chose GitHub.

## Decision

Signing in is optional. Without it, the game works as it does today: progress stays in the browser and no cookie is set.

**Where it runs.** A small Worker answers under `/api` and keeps its data in Cloudflare D1. Pages and assets are still served without running any code.

**What we ask GitHub for.** Public profile information only, by requesting no scopes. We read the player's id and username once, then throw GitHub's token away.

**What we store about a player:**

| Data                                                         | Why                                                  |
| ------------------------------------------------------------ | ---------------------------------------------------- |
| GitHub user id                                               | To know it's the same person. Usernames can change   |
| GitHub username                                              | To show who is signed in                             |
| Best score per Level, opened Galaxies and solved Problems    | This is the progress                                 |
| A random id for each reset                                   | So a device that missed a reset can't undo it        |
| When they signed up and last played                          | To delete unused accounts, and tell new from deleted |
| A hash of each session's token, and when the session expires | To keep them signed in and to sign them out          |

We don't store an email address, a photo, an IP address or any code they write.

**How long we keep it.** A session ends 30 days after it was last used. Progress is kept until the player deletes their account, or for two years after they last used it. D1 keeps seven days of history on the free plan and that can't be turned off, so deleted data can be restored for up to a week.

**Dev and production.** Each site has its own database, its own GitHub OAuth app and its own secrets. The session cookie belongs to one address only, so signing in to dev does nothing on debuggery.io.

**What it costs.** Nothing at first. In December 2026 the free plans allow 100,000 Worker requests and 100,000 written rows a day, and 5 GB of storage. If we reach a daily limit, saving stops until midnight UTC while the game carries on in the browser. Paid Workers start at $5 a month, and moving to them would be a separate decision.

## Consequences

- The rule in CLAUDE.md that the site has no server and no cookies now has one exception, for `/api` and signed-in players. The ban on third-party scripts and trackers stands.
- The browser's copy still comes first. The server's copy catches up with it, so the game has to work when `/api` doesn't.
- Problems run the player's code on this same origin. A cookie that scripts can't read is still sent with their requests, so that code could change or delete the player's progress. Before sign-in ships, the script that runs player code has to be served with `connect-src 'none'` in its own security policy, and no `GET` request may change anything.
- Scores come from the player's browser, so they can be faked. That's fine for private progress. A public leaderboard would need a different design.
- We now hold personal data. A privacy page and a way to delete an account ship before sign-in reaches debuggery.io (DEB-31).

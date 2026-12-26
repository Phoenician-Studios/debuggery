# 0065: `main` releases itself, and a check runs once for the same files

Status: Accepted (2026-12-26)

Replaces the `production` branch in [0004](0004-dev-site-and-a-production-branch.md). The dev site stays.

## Context

Players saw nothing new until somebody opened a second pull request, from `main` to `production`, and merged it. Finished work waited for that, and the two branches drifted apart in their history.

CI also repeated itself. The same files were checked on the pull request, again on `main`, and again on the way to `production`, and then the browser tests played the live site once more. A change to one page ran every Level and every lesson.

## Decision

1. **Every merge to `main` goes live** once all the checks have passed on it, the browser tests included. There is no `production` branch.
2. **GitHub Actions deploys**, in the last job of the CI run, with a Cloudflare token that only `main` can use. Cloudflare's own build can't wait for the checks.
3. **A check runs once for the same files.** When it passes, it leaves an artifact named after a hash of every file it reads. A later run on any branch that finds the artifact skips the check. A pull request from a fork can use these artifacts, but the ones it leaves don't count.
4. **When in doubt, a check runs.** `tools/ci/checks.ts` lists the files. The unit tests and browser tests list the few they don't read, so a new folder counts by itself. If the lookup fails, everything runs.
5. **Everything runs twice a week**, to find what broke without a change here, such as a new version of the machine CI runs on.
6. **The browser tests no longer play the live site after a release.** They have played the same files already.

We considered comparing a change with the branch it goes to and running the checks for the folders it touched. After a merge that broke something, the next one could then skip the check that would have shown it, and release both. A hash of the files has no memory of the order things merged in.

We also considered letting Cloudflare build `main` for production, as it does for dev. That needs no token, but it's live before the checks on `main` have finished, so two changes that only break together would reach players.

## Consequences

- Merging is releasing. Work that players shouldn't see yet stays in its pull request.
- A migration reaches production minutes after it merges, so removing a column needs a second pull request, once the first is live.
- When merges come close together, the last one releases them all.
- A file that a check opens by its path, outside the folders in `checks.ts`, has to be added there by hand. The runs twice a week limit how long a mistake can last.
- Nobody plays the site in a browser after a release. The check every few hours still says when it's down.

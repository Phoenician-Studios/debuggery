# 0043: Players can sign in with Google too

Status: Accepted (2026-12-24)

## Context

[0006](0006-players-save-progress-with-github.md) lets players sign in with GitHub to save their progress. Someone who is still learning to code often has no GitHub account, and nearly everyone has a Google one.

## Decision

A player can sign in with GitHub or with Google. Everything 0006 says about sessions, cookies, deletion and how long things are kept applies to both.

**What we ask Google for.** The scopes `openid` and `profile`, and never the email address. We read the account's id and first name once, then throw Google's token away. If there's no first name, we use the full name that Google shows.

**What we store.** Google's id for the account, and that name. Google's ids never change and are never reused. They're longer than a JavaScript number can hold, so they're kept as text.

**No Google code on the page.** Google recommends its own script for the button. That would be a third-party script on every page, so the site uses its own button and the same redirect as for GitHub. The button follows Google's rules for its logo and colors.

**Each provider has its own callback address,** so an answer from one can't pass for an answer from the other.

**Which row is whose.** Every table names a player by `github_id`. A migration has to work with the release before it, so that column can't be renamed in one step. It stays the player's id in every table. For someone who signs in with Google it's a random negative number, which GitHub never gives out, and `google_id` says who they are. In the code it's called the player's id.

**Two accounts stay two accounts.** Someone who signs in with GitHub one day and Google the next has two. We don't match them by email address, because we don't ask for one, and matching by address is a known way to take over somebody's account.

## Consequences

- Each site needs a Google OAuth client and two more secrets. Without them, only the other way of signing in is offered.
- With both set up, the header's "Sign in" opens a choice of two buttons, so signing in from there takes one more press.
- When someone signs in with their other account in the same browser, the progress in that browser is added to it. Nothing brings the two together otherwise. Linking accounts would be a separate decision.
- The name `github_id` in the database is misleading for Google players. Giving the column a neutral name would take a copy of each table over two releases.
- We now hold the first names of some players, which can be more personal than a username. The privacy page says so.

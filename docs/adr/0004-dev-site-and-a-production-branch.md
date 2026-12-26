# 0004: `main` goes to a dev site, and a `production` branch goes to players

Status: Accepted (2026-12-22), `production` branch replaced by [0065](0065-main-releases-itself.md)

## Context

We want to try changes on a real address, often from a phone, before players see them. Cloudflare can build one repo into several Workers, each following its own branch.

## Decision

Two Workers in the debuggery Cloudflare account, both described in `wrangler.jsonc`:

| Site       | Address          | Worker          | Updates when                    |
| ---------- | ---------------- | --------------- | ------------------------------- |
| Dev        | dev.debuggery.io | `debuggery-dev` | a pull request merges to `main` |
| Production | debuggery.io     | `debuggery`     | `main` merges to `production`   |

A release is a pull request from `main` to `production`. Fixes go to `main` first, urgent ones included, so `production` never holds work that `main` lacks.

We considered letting `main` go straight to production with a `dev` branch in front of it. Every pull request would then have to target `dev`, and forgetting would release unfinished work to players.

## Consequences

- Merging is safe to do often, and releasing is a separate choice that can be made from a phone.
- Players see nothing new until someone opens the release pull request.
- Best scores live in the browser per address, so playing on dev never touches scores on the live site.
- The dev site is public. Nothing secret belongs on it, which is already true of a public repo.
- Both branches are protected, so nothing reaches either site without a pull request and passing checks (DEB-16).

# 0004: One Worker, with a preview for every pull request

Status: Proposed (2026-12-22)

## Context

Clement wants to try a change on a real address before players see it, often from a phone. The usual answer is a second, long-lived staging site. Debuggery is static files with no database, accounts or secrets, so a staging site would hold nothing the live one doesn't, and it could only show one change at a time.

## Decision

Debuggery runs as one Cloudflare Worker, `debuggery`, in its own Cloudflare account. Cloudflare builds it from GitHub:

- A push to `main` updates the live site, which will move to debuggery.io (DEB-22).
- A push to any other branch updates that branch's preview, and Cloudflare posts the address on its pull request. Those previews are our staging.

The build and its settings live in this repo. The dashboard only holds what has to be there: the GitHub connection and the commands to run.

## Consequences

- Several pull requests can be tried side by side, and there is no staging branch to keep in step with `main`.
- Each address keeps its own best scores in the browser, so trying a preview never touches scores from the live site.
- Preview addresses are public. Nothing secret belongs in a branch, which is already true of a public repo.
- Merging is releasing, so `main` needs required checks (DEB-16).
- `wrangler preview` is still in open beta. If it lets us down, `wrangler versions upload` also gives each build an address.
- If Debuggery ever gains a database or accounts, revisit this. Previews would then need data of their own, and a permanent staging Worker may earn its keep.

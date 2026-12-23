# 0011: Cloudflare counts visits

Status: Accepted (2026-12-22)

## Context

Cloudflare adds its Web Analytics script to every page of a site on its free plan unless the owner turns it off. We noticed it on debuggery.io and dev.debuggery.io after the site was live. It broke our rule against third-party scripts, and the privacy page didn't mention it.

It does tell us something we can't see otherwise: whether anyone visits, and how fast the site is for them. We could turn it off and go without, count visits ourselves in the Worker, or keep it.

Clement chose to keep it.

## Decision

Cloudflare Web Analytics stays on, as the only third-party script. It's the one Cloudflare adds. We don't put a copy in the repo.

It reports the address, the referring site, load times, country, browser, operating system and device type. Cloudflare says it uses no cookies or browser storage, drops IP addresses, and doesn't follow people by fingerprint. We checked on debuggery.io that it sets no cookie a script can read and leaves nothing in local storage.

Our pages differ only after the `#`, and the reports count them all as `/`. So the numbers cover the site as a whole, not a Level or a Lesson.

The privacy page tells everyone about it, signed in or not.

## Consequences

- This replaces the line in [0006](0006-players-save-progress-with-github.md) that says the ban on third-party scripts stands. The ban still covers everything else: ads, other analytics, and anything that recognises a person.
- The script runs on the same origin as `/api`, so it could act as a signed-in player. We already trust Cloudflare with the site and the database, so this adds no new company to trust. A script from anyone else would.
- We never send it scores, usernames or code.
- The switch lives in Cloudflare, so no pull request shows it changing. If Cloudflare changes what the script collects, the privacy page has to change too.

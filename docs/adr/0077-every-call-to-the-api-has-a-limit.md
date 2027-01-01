# 0077: Every call to the API has a limit

Status: Accepted (2026-12-31). Plays have the account's limit since [0080](0080-playing-takes-an-account.md), and none of their own.

Adds to [0006](0006-players-save-progress-with-github.md), and replaces its policy for the script that runs players' code.

## Context

Feedback, plays and crashes had a limit for each address from the start ([0025](0025-visitors-can-send-feedback.md), [0028](0028-the-site-counts-plays.md), [0032](0032-the-site-counts-crashes.md)). Signing in, the session and saved progress came later, and each new route had to remember to ask for one. A limit should be what a route gets by being there.

An address isn't a person. Everyone in a classroom or an office can share one, and somebody on a phone can have a new one every few minutes. An account is the better thing to count, but only once somebody is signed in.

## Decision

1. **One address can send 600 requests a minute to the API**, whatever they ask for. That's checked before anything is read from the database, so a new route is covered without doing anything.
2. **One address can send 120 sign-in requests a minute**, which is 60 people signing in. Whoever goes over it lands on the page they came from, with the note that signing in didn't work. We don't ask GitHub or Google anything.
3. **One account can change its data 60 times a minute**, from all its addresses together. That covers saving progress, resetting it, the name and avatar, signing out everywhere and deleting the account.
4. The lower limits for feedback, plays and crashes stay.
5. **Code that players write can run, and load nothing.** Its script is served with `default-src 'none'; script-src 'unsafe-eval'`, so there are no requests, scripts, fonts or further Workers, from this site or any other.
6. Browsers are told to open debuggery.io over HTTPS only, for a year after each visit.

Cloudflare does the counting, with the rate limiting that comes with Workers. It counts for each of its locations and forgets after a minute, so the numbers are approximate. We never store or log an address, and the log says that a request was turned away but not whose.

We considered counting in our own database, which would be exact. Every request would then write to it, and that's the load a limit should keep away.

## Consequences

- Ordinary play stays far below this. Opening a page sends one or two requests, and so does solving something.
- Progress that's turned away stays in the browser, and is saved with the next solve or visit.
- A class of 30 behind one address has 20 requests a minute for each person. If a much larger group ever reaches the limit, they can go on playing, and saving catches up later.
- The numbers are in `wrangler.jsonc`, for dev and production separately.
- Something that players' code needs to load, such as a library, has to be part of the script or handed to it by the page, as PostgreSQL's files are.

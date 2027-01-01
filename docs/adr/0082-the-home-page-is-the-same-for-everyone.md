# 0082: The home page is the same for everyone, and Continue leads players back

Status: Accepted (2027-01-01)

Replaces points 2, 3 and 6 of [0062](0062-the-home-page-has-one-first-step.md), which are about returning players. What it says about a new visitor, the sections and what the browser remembers stays. Adds to [0060](0060-the-menu-follows-what-you-came-to-do.md).

## Context

The home page was two pages at one address. As soon as a browser had saved something, "Think like an engineer." made way for "Welcome back" and a card with what to go on with. Nobody was told that there are two versions, and a player couldn't get back to the first one.

It also said "Welcome back" to people who weren't signed in, because it only looked at what the browser had saved. Somebody who has just signed out doesn't expect to be greeted.

## Decision

1. **`#/` is the landing page for everyone.** It always has the same headline and the tiny bug. Only its one button depends on the browser: it says "Continue where you left off" once there's something saved, and leads to the first bug until then.
2. **What a player goes on with is on a page of its own, Continue, at `#/continue`.** It has the card from 0062: an interview plan first, and then what was open last or what comes next. It's the first link in the menu under the player's name.
3. **Only a signed-in player is greeted**, by name: "Welcome back" to somebody who has done something here, and "Welcome" to somebody new. Somebody who's signed out reads "Pick up where you left off.", or "Nothing to continue yet." with the first bug and a way to sign in.
4. **The greeting waits until it's certain.** It has the focus, so it can't change while somebody reads it or listens to it. The page waits for the API to say who is here, and in a browser with nothing saved, for the player's progress. If the API can't be reached, or takes more than five seconds, the page opens without a greeting.
5. **The site's name leads to `#/` from every page, for everyone.**
6. **Signing in on the landing page leads to Continue**, because the landing page has nothing new to say to a player. The API decides that, and only after a sign-in that worked. Somebody who cancels is back on the landing page. Signing in anywhere else still leads back to that page.
7. **A blocked account gets no card**, because everything on it is closed to them.

Continue says what to do now, Progress how far somebody is in everything, and Profile what they've finished.

| Where the site's name leads a signed-in player | Why it's good                                           | What it costs                                                 |
| ---------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------- |
| To Continue, as GitHub does with its own       | One click less for somebody who comes back              | The landing page is hard to find again, which was the problem |
| To the landing page, like for everyone else    | One address for one link, and the landing page is there | One more click, on its button or in the menu                  |

We chose the second one.

We didn't call the page Home, because that's `#/`. It isn't a dashboard either: it has one thing to do, and no overview.

## Consequences

- Somebody who opens debuggery.io to go on with something clicks twice where it was once. They can bookmark `#/continue`.
- Somebody who has played without an account can go on without signing in. Once playing takes an account (DEB-455), they can still see what they were doing, and have to sign in to go on with it.
- The home page no longer needs to know who is signed in.

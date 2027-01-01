# 0082: The home page is the same for everyone, and Continue leads players back

Status: Accepted (2027-01-01)

Replaces points 2, 3 and 6 of [0062](0062-the-home-page-has-one-first-step.md), which are about returning players. What it says about a new visitor, the sections and what the browser remembers stays. Adds to [0060](0060-the-menu-follows-what-you-came-to-do.md).

## Context

The home page was two pages at one address. As soon as a browser had saved something, "Think like an engineer." made way for "Welcome back" and a card with what to go on with. Nobody was told that there are two versions, and a player couldn't get back to the first one.

It also said "Welcome back" to people who weren't signed in, because it only looked at what the browser had saved. Somebody who has just signed out doesn't expect to be greeted.

## Decision

1. **`#/` is the landing page for everyone.** It always has the same headline and the tiny bug. What leads on from them depends on the visitor: to the first bug for somebody new, and to "Continue where you left off" once the browser has something saved.
2. **What a player goes on with is on a page of its own, Continue, at `#/continue`.** It has the card from 0062: an interview plan first, and then what was open last or what comes next. It's the first link in the menu under the player's name.
3. **Only a signed-in player is greeted**, by name: "Welcome back" to somebody who has done something here, and "Welcome" to somebody new. For anybody else the page is called Continue, like its link, because that's right whatever is on the card. Somebody new gets the first bug there, and a way to sign in.
4. **The heading never changes once it's there**, because it has the focus, and somebody may be reading it or listening to it. So the page first waits for the API to say who is here, and in a browser with nothing saved, for the player's progress. If that takes more than five seconds, or the API can't be reached, the page opens with what it knows. News that comes later changes the card, and not the heading. Only signing out does, because the name has to go.
5. **The site's name leads to `#/` from every page, for everyone.**
6. **Signing in on the landing page leads to Continue**, because the landing page has nothing new to say to a player. The API decides that, and only after a sign-in that worked. Somebody who cancels is back on the landing page. Signing in anywhere else still leads back to that page.
7. **A blocked account gets no card and no button on the landing page**, because everything they lead to is closed to them.

Continue says what to do now, Progress how far somebody is in everything, and Profile what they've finished.

| Where the site's name leads a signed-in player | Why it's good                                           | What it costs                                                 |
| ---------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------- |
| To Continue, as GitHub does with its own       | One click less for somebody who comes back              | The landing page is hard to find again, which was the problem |
| To the landing page, like for everyone else    | One address for one link, and the landing page is there | One more click, on its button or in the menu                  |

We chose the second one.

We didn't call the page Home, because that's `#/`. It isn't a dashboard either: it has one thing to do, and no overview.

## Consequences

- Somebody who opens debuggery.io to go on with something clicks twice where it was once. They can bookmark `#/continue`.
- Playing takes an account ([0080](0080-playing-takes-an-account.md)). Somebody who has played without one still sees what they were doing, and the card has the ways to sign in, which lead straight back to it. Lessons, interviews and an interview plan need no account, so the card leads to them as before.
- The landing page still has to know who is signed in, for a blocked account and for its line about not needing one.

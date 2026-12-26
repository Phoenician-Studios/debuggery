# Four ways through the site

The visitors that the menu is planned for ([ADR 0060](adr/0060-the-menu-follows-what-you-came-to-do.md)), page by page. Each one says what works today and what's still missing. A change to the menu, the home page or what a page leads to next should leave all four with a clear way on.

## A first visit

Somebody follows a link and wants to know what this is.

1. **Home page**, `#/`. It says what the site is, and has a tiny bug to solve right there. The main button opens the first bug.
2. **The first bug**, `#/bug-hunt/<bug>`. They read the bug report, find the line and choose a fix. The menu scrolls away, or on a phone makes room.
3. **The same page, solved.** It explains the cause, and leads to the next bug and to a lesson about this one.
4. They finish with a second bug, or open **Practice** in the menu to see what else there is.

A link to a lesson in search results starts at `/lessons/<lesson>` instead. The menu is in view from the start there, and stays. The other lessons of the track are listed beside the text, or folded away above it on a phone.

_Still missing:_ the home page has 11 links that start something, so the first step isn't obvious (DEB-356).

## Coming back

Somebody solved a few things last week, in this browser or signed in.

1. **Home page**, `#/`. The main button is the next bug.
2. Or **Progress**, `#/progress`, one click away in the menu. Its first row is whatever was left half done, in any section.
3. **What they were doing**, where they left it.
4. When it's solved, they go on to the next one in the same list. After the last one, the page suggests something in another section.

_Still missing:_ the home page only knows about bugs, so an incident or a lesson that was left half done takes the detour through Progress (DEB-356).

## Preparing for an interview

Somebody has an interview in five days.

1. **Interviews** in the menu, `#/interviews`.
2. **Interview plan**, `#/interviews/plan`. They say what job it is, how many days they have and how much time a day.
3. **The first thing on day one**: a lesson, a problem, a bug, a code review or a question to answer out loud.
4. **The next thing in the plan**, from the end of the page. **Back to your plan** is in the header and the footer, with that thing ticked off.
5. They finish on the last day, which repeats the questions that didn't go well.

_Still missing:_ nothing.

## Having just signed in

Somebody wants to keep their progress.

1. **Sign in**, in the header of any page, or in the invitation under the next step once they've solved three things. GitHub or Google asks for permission.
2. **The page they were on.** Their avatar and name are in the header now, and what they did in this browser is added to the account.
3. **The menu under their name**, which leads to the page with their name and avatar. That's Account today, and becomes Profile (DEB-362).
4. **Progress**, or back to what they were doing.

_Still missing:_ nothing invites somebody to choose a name and an avatar (DEB-362).

## Getting stuck

It can happen on any of these. **More** in the menu has Support for somebody who needs an answer, and Feedback for somebody who doesn't. It will have Settings too (DEB-359).

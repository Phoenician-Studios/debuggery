# Four ways through the site

The visitors that the menu is planned for ([ADR 0060](adr/0060-the-menu-follows-what-you-came-to-do.md)), page by page. Each one says what works today and what's still missing. A change to the menu, the home page or what a page leads to next should leave all four with a clear way on.

## A first visit

Somebody follows a link and wants to know what this is.

1. **Home page**, `#/`. It says what the site is. One button opens the first bug, and a tiny bug to solve right there leads to the same place.
2. **The first bug**, `#/bug-hunt/<bug>`. They read the bug report. Where the code will be, they can sign in with GitHub or Google, and come back to this page.
3. **The same page, signed in.** They find the line and choose a fix. The menu scrolls away, or on a phone makes room.
4. **The same page, solved.** It explains the cause, and leads to the next bug and to a lesson about this one.
5. They finish with a second bug, or open **Practice** in the menu to see what else there is.

A link to a lesson in search results starts at `/lessons/<lesson>` instead. The menu is in view from the start there, and stays. The other lessons of the track are listed beside the text, or folded away above it on a phone. Everything can be read, and under an example that runs is a button to sign in for that.

## Coming back

Somebody solved a few things last week, in this browser or signed in.

1. **Home page**, `#/`. It's the same page as on a first visit, and its one button now says that it continues where they left off.
2. **Continue**, `#/continue`. It greets a signed-in player by name. Its card has what they had open last, in any section, or what follows it. When that's something to solve and nobody is signed in, the card has the ways to sign in. Somebody who's signed in can also open it from the menu under their name, on any page.
3. Or **Progress**, `#/progress`, one click away in the menu. Its first row is whatever was left half done, in any section.
4. **What they were doing**, where they left it.
5. When it's solved, they go on to the next one in the same list. After the last one, the page suggests something in another section.

## Preparing for an interview

Somebody has an interview in five days.

1. **Interviews** in the menu, `#/interviews`.
2. **Interview plan**, `#/interviews/plan`. They say what job it is, how many days they have and how much time a day.
3. **The first thing on day one**: a lesson, a problem, a bug, a code review or a question to answer out loud.
4. **The next thing in the plan**, from the end of the page. **Back to your plan** is in the header and the footer, with that thing ticked off.
5. They finish on the last day, which repeats the questions that didn't go well.

_Still missing:_ nothing.

## Having just signed in

Somebody wants to play, or to go on where they left off.

1. **Sign in**, on the page of what they want to play, on the card on Continue, under an example in a lesson, or in the header of any page. GitHub or Google asks for permission.
2. **The page they were on**, or what the card was about. Their avatar and name are in the header now, and what they did in this browser is added to the account. From the home page they come to **Continue** instead, which has what to do next.
3. **The menu under their name.** Continue is the first link in it, and leads back to what they were doing. Profile has their name and avatar, and asks them to choose both until they have.

_Still missing:_ nothing.

## Getting stuck

It can happen on any of these. **More** in the menu has Feedback, and will have Support for somebody who needs an answer (DEB-364) and Settings (DEB-359).

# 0037: An interview plan is one ordered list, cut into days

Status: Accepted (2026-12-24)

## Context

The site has about 300 things to read, solve and answer. Somebody with an interview in five days can't tell which of them to do first, and Interview practice only helps with the questions.

## Decision

1. `#/interviews/plan` asks for the kind of job, the language or framework, the days left (1, 3, 7 or 14) and the time a day (30 minutes, 1 hour or 2 hours). It then lists what to do each day, all of it already on the site.
2. There's one list for each kind of job, most important first, in `web/src/interview-plan/priorities.ts`. The language or framework swaps items in and out. The days and the time only decide where the list is cut, so a short plan is the start of a long one.
3. No day takes longer than the time somebody gave. Reading is done in one go. Practice that doesn't fit goes on the next day.
4. The last day of a plan longer than a day has nothing new. It repeats the questions marked to see again, then the ones not answered yet, then the rest. If there's time left, it leads to the practice of earlier days that's still open.
5. Where the site has too little for a job, the plan is shorter and says so. It also names what interviewers ask about that the site doesn't have.
6. The plan ticks off what the browser already knows is done. It saves only the four choices, in the browser. The days have numbers and no dates, so a missed day waits without a comment.
7. Somebody with a plan sees a link to it in the header and at the end of every page, until they remove the plan. The pages themselves don't know about it.
8. There's no score, streak or reminder, and the page promises no result.

## Consequences

- Somebody has to decide what matters most, and the order is a judgment. New content doesn't show up in a plan until it's added to a list.
- The tests go through every combination: nothing twice, nothing missing, nothing before the Lesson it builds on, and no day over its time.
- Problems don't say how long they take, so the plan counts 15, 25 and 40 minutes for easy, medium and hard ones.
- Data structure pages can't be marked as read. The plan counts one as done when its question has been answered.
- The plan leaves out the first Lessons of a language or framework. It's for somebody who works with it already, and the page says that.

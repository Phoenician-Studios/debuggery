# 0015: Learn shows how deep each part goes

Status: Accepted (2026-12-23)

## Context

Learn listed nine subjects as equal cards. Nothing said which ones suit somebody new, and most tracks were one long list that mixed first steps with problems you only meet at scale. A beginner could open Spring Boot before Java, and an experienced engineer had to read down to lesson 13 to find something new.

## Decision

- Every track has stages, and every stage has a Depth: basics, everyday or deep. The depth never goes down through a track.
- A depth rates the material, not the reader. Somebody can want the hard parts of Java and the basics of React on the same day, so the site never asks people what level they are.
- Learn has a choice of Everything, Basics, Everyday work and Hard parts above the cards. It points each card at that part of its subject and names the lesson to open. It starts at Everything and is remembered in the browser.
- Nothing is hidden or locked. A subject with nothing at the chosen depth stays on the page, last on its shelf, and says so.
- A stage has an address of its own, such as `#/lessons/track/java/threads`. The cards, the list of stages on a track's page and the link back from a lesson all use it.
- A card says which subject it builds on.

## Consequences

- A new track needs stages and depths from the start, even a short one.
- Changing a stage's id breaks links to it. They open the top of the track instead.
- Separate pages for each depth were the alternative. They would have split every track in three and hidden what comes next.

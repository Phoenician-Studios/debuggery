# 0067: A lab can take a crowd of the player's own, which never counts

Status: Accepted (2026-12-27)

## Context

A player could only change the design. To find where a design stops working, they also have to change the load. With more settings a player can also make an evening that's too easy, or one that takes a phone far too long to play.

## Decision

1. **The player can make up a crowd in the ticket sale**: how many people come, how fast, and whether a server stops and when. It starts as the first night's crowd, so whatever the player changes is the only difference.
2. **Only the two set nights count.** A Run with an own crowd says so in its heading and in the list of Runs, never solves the lab, and never stands in for the first night.
3. **Only Runs with the very same crowd are compared.** The estimate isn't shown next to an own crowd either, because it's about the crowd in the brief.
4. **A crowd has 5,000 to 20,000 people.** The upper limit keeps a Run at about three seconds on a phone with the slowest design. The lower one leaves enough buyers for a good design to meet every Target, so the results never blame a design for people who didn't come.
5. **The settings are optional in the shared page.** A lab without them works as before.

## The measurement

Chromium with a production bundle and its processor slowed down four times, as Lighthouse does for a phone. No real phone was used. The slowest designs have 12 servers, the largest database and seats kept for one minute.

| Crowd                | Time            |
| -------------------- | --------------- |
| Second night, 22,000 | 2.5 s           |
| Own crowd of 20,000  | 2.4 to 3.2 s    |
| Own crowd of 22,000  | up to 3.4 s     |
| Own crowd of 25,000  | up to about 4 s |

The second night took 3.7 to 3.9 seconds before this change. Waiting for a response is now one line of timeouts instead of an event for each request, and each design still gives exactly the same evening. That's why `modelVersion` stays the same and nobody loses their Runs.

We considered limiting the work of a Run instead of the crowd. A Run would then stop partway for some designs, and the player would have to know why.

## Consequences

- A change that makes the simulation slower has to be measured again, or the limit is wrong.
- A crowd larger than the first night's isn't possible. The player can send the same people faster instead.
- Changing the limits to allow less makes saved Runs outside them unreadable, so that needs a new `modelVersion`.

# 0030: The site uses the names people use at work

Status: Accepted (2026-12-24)

## Context

Debuggery had grown its own vocabulary. A player spent Probes, lit stars and ended up at "What this one was about". Those words made the site memorable, and also had to be learned, and none of them is useful anywhere else. People come here to get better at their work and at interviews, where the right name is often half of the answer. Somebody could write a debounce here without ever being told that's what it was.

The other side is real too. A name can give a bug away, so it can't appear before the Level is solved. And the map is what people remember.

## Decision

1. Whatever has a name in the field goes by that name, with a plain explanation the first time.
2. Before something is solved, the page describes the symptom or the task. Only the last hint may name the pattern. After solving or giving up, the page names the pattern or the kind of bug, with a one-sentence definition. The search on Learn finds a Problem by its pattern without showing the name.
3. A name counts when the official docs, a textbook or a catalog such as CWE or OWASP uses it. Something without such a name goes without one, because a made-up name is worse than none in an interview.
4. A word that's needed to use the site is an ordinary one.
5. Theme words stay on the map. They never carry an instruction or a result by themselves.

For the screens that means:

| Before                             | Now                              |
| ---------------------------------- | -------------------------------- |
| Probe                              | Inspect                          |
| What went wrong, Cause             | Root cause                       |
| Next time                          | How to prevent it                |
| What to remember (incidents)       | Key takeaway                     |
| Basics, Everyday work, Hard parts  | Basics, Intermediate, Advanced   |
| 3 of 29 lit, You've lit every star | 3 of 29 solved, You've solved... |
| Next star                          | Next bug                         |
| No star here                       | Page not found                   |
| Galaxy (the switch beside List)    | Map                              |
| Labs (the page's heading)          | System design labs               |

"How to prevent it" rather than "Best practice", because the text says how to avoid this one bug and doesn't claim more. An incident already has a part called Prevention, so its last part is the key takeaway, the sentence to bring to an interview.

## Consequences

- The code and the Level files still say Probe, Star, `everyday` and `deep`. The glossary gives the word on screen where it differs.
- The names of the depths rate the material, as they did before ([0015](0015-learn-shows-how-deep-each-part-goes.md)). Nobody is asked for their level.
- Bug Hunt, the galaxies and the joke paywall stay. Nobody has to understand them to play.

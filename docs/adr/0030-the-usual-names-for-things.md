# 0030: The site uses the usual names for things

Status: Accepted (2026-12-24)

## Context

Somebody who solved "Wait until the typing stops" had written a debounce, and nothing told them so. The same was true of the LRU cache, the topological sort and most other Problems. People practice here to get ready for work and interviews, where the word is half the answer.

Several Concepts had softer names than the real ones, such as "Waiting lines" for queueing theory. And some of our own words had to be learned to use the site, and were useful nowhere else.

Naming things too early has a cost as well. "Implement debounce" tests memory. A description of the task asks the player to recognize the problem, which is what an interviewer does.

## Decision

1. If people say it at work or in an interview, we use the official term, with a plain explanation the first time.
2. Before solving, we describe the symptom or the task. The last hint may name the pattern. After solving or giving up, we always name the pattern or the kind of bug, with a one-sentence definition.
3. A word that's needed to use the site is an ordinary one.
4. Theme words, such as star and galaxy, stay on the map. They never carry an instruction or a result by themselves.
5. Teaching text is precise and calm: no jokes, no slogans, no softened terms. Bug reports, alerts and story titles can keep their character.

A name counts as standard when it's in official docs, a textbook or a well-known catalog such as CWE or OWASP. Without one, we leave the name out and let the explanation do the work.

## Consequences

- The search in Learn finds a Problem by its pattern's name, because somebody who types "debounce" wants to practice exactly that. The result shows the Problem's own title and not the name. Levels and Incidents aren't in that search: there, the name says what to look for in the code.
- Five Levels and one Problem have no name. Their pages show the topics, as before.
- Concepts can get a better name at any time. Their ids stay, since saved progress and links use them.

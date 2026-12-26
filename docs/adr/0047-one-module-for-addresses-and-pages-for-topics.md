# 0047: One module knows every address, and topics get pages of their own

Status: Accepted (2026-12-26)

Replaces point 4 of [0037](0037-lessons-have-pages-of-their-own.md) and of [0046](0046-plain-addresses-and-real-404s.md). The rest of both stands.

## Context

Only lessons could be found through a search. The 22 pages about data structures, algorithms and Big O are just as much for reading, and they were still behind `#/`.

Two things made it hard to move more pages. Three files each read a part of the addresses, so a new kind of page meant changing all of them. And a page about a data structure comes in three languages, with the language in its address ([0010](0010-one-page-per-structure-three-languages.md)).

| Where the language goes          | Why it's good                                                                                            | What it costs                                                      |
| -------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| In the path, `/dsa/stack/java`   | A search for "stack in Java" can find the Java version                                                   | 66 pages whose text is mostly the same, competing with each other  |
| In a query, `?language=java`     | The server sees it                                                                                       | The file is the same for all three, so it would show the wrong one |
| Nowhere, only remembered         | One short address                                                                                        | A link can't say which language it's about                         |
| After the `#`, `/dsa/stack#java` | One page and one address for search engines. Links still say the language, and changing it loads nothing | The Java and Python versions aren't in the file                    |

## Decision

1. `web/src/addresses/` is the only place that knows what's at an address. `route.ts` has one table, read both ways: from an address to a page, and from a page to the one address we link to. Old addresses are in the same table.
2. Every data structure and algorithm has a page at `/dsa/<id>`, and every page about Big O one at `/big-o/<id>`. The build writes them the way it writes lessons.
3. The language goes after the `#`. The file has the TypeScript version, and the app shows the language in the address, or else the one somebody chose last. The switch between languages keeps its room until the app is there.
4. Old links such as `#/dsa/stack/java` go on to `/dsa/stack#java`. The lists stay at `#/dsa` and `#/big-o`.
5. Problems come next, then incidents, code reviews and labs. A page that asks somebody to work something out may only move once a test proves that its file doesn't hold the answer.

## Consequences

- Someone who reads in Java or Python sees TypeScript until the app takes over. The text at the top is the same in every language, so it's the code further down that changes.
- Searching for a data structure in Java leads to a page that opens in TypeScript.
- A new kind of page is a line in the table and a case in `App.tsx`. TypeScript complains when either is missing.
- Moving from the list to a page loads a page, as it does for lessons.
- To give more pages a file, add a module like `tools/pages/topicPages.ts` that says which ones there are.

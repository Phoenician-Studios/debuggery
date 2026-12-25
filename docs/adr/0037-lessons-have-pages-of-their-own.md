# 0037: Lessons have pages of their own, written by the build

Status: Accepted (2026-12-24)

## Context

Every page of the site was at an address like `/#/lessons/java-arrays`. Browsers keep what comes after the `#` to themselves, so to a search engine or a link preview the whole site was one page about nothing in particular. Lessons are the part people would search for, and nobody could find them.

| Option                           | Why it's good                                                              | What it costs                                                              |
| -------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Leave it                         | Nothing to build                                                           | Lessons are only found from inside the site                                |
| A framework that renders pages   | Does all of this, and moves between pages without loading them             | Rewrites the site's routing and adds a big dependency                      |
| Render each page on the server   | Always up to date                                                          | Runs code for every visit, on a site that's free because it's files        |
| Write the pages during the build | Files, like the rest of the site. The text is there before any script runs | Opening a lesson loads a page, and the first drawing has to match the file |

## Decision

1. After Vite, `tools/lesson-pages/build.ts` draws each lesson with the app's own components and writes it to `dist/lessons/<id>.html`. Cloudflare serves that at `/lessons/<id>` with no redirect. The links, the canonical and the sitemap all use that address.
2. The app takes over the page that's there instead of drawing it again, so a reader keeps their place and what they've selected. Whatever depends on the reader waits for that moment (`useIsTakenOver`), because the build knows nothing about them. "Mark as read" keeps its room until then.
3. Java comes first, then the other Tracks whose examples are only read, and then the ones with an editor. On those pages the code is there to read, and the editor arrives after the app.
4. Levels, Problems, Incidents, labs and the lists stay behind the `#`, so no answer turns up in a search result.
5. There's still no router. A link between a lesson page and the rest of the site loads a page, with a short fade in browsers that can do it.
6. Old `/#/lessons/<id>` links go on to the new page. Signing in on a lesson comes back to it.

## Consequences

- A lesson can be read without scripts, and before they arrive. If they never do, the text stays and the page says to reload.
- Anything a lesson draws the first time has to be the same for everyone: no storage, dates or screen sizes. `takeOver.test.tsx` and `browser-tests/lesson-pages.spec.ts` fail when it isn't.
- Opening a lesson from Learn is a page load. Most files are in the browser's cache by then. Going back returns to the same place in the list, which the app now has to remember itself (`keptPosition.ts`).
- Cloudflare answers an address that doesn't exist with the home page and a 200. The "Page not found" screen asks search engines to skip it, which only works for the ones that run scripts.
- Someone who has solved every bug a lesson explains sees that link go away when the app takes over. It's at the end of the page, so only the buttons under it move.
- The first page after a release can be an old one whose scripts are gone. It reloads itself, as the home page already did.
- `dev` keeps its `noindex` header, and its pages name debuggery.io as the original.

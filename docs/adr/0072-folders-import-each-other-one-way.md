# 0072: Folders import each other one way, and lint checks it

Status: Accepted (2026-12-28)

## Context

The code is grouped by feature, but nothing said which feature may import which. Lint and the type checker accept almost any import. We tried the wrong ones on purpose: the site took a function from the API's side, `shared/` took one from the site, and both checks passed.

The four areas (`web`, `worker`, `shared` and `tools`) had stayed apart anyway. Inside `web/src` it was different. 32 of its 50 folders import each other in one big loop. Bug Hunt was the first game, so it still holds things that belong to everyone. 100 files outside it import `bug-hunt/progress.ts`, and 73 of them only want a safe way to use the browser's storage.

In a loop, no folder can be understood, tested or moved without the others, and a change in one can reach a page that seems to have nothing to do with it.

## Decision

1. **The four areas depend on each other one way.**

   | Area      | What it is                             | May import      |
   | --------- | -------------------------------------- | --------------- |
   | `shared/` | What the site and the API agree on     | nothing here    |
   | `worker/` | The API                                | `shared`        |
   | `web/`    | The site                               | `shared`        |
   | `tools/`  | Builds the site and checks the content | `web`, `shared` |

2. **Inside `web/src`, folders don't import each other in a loop.** That sorts them into layers without anyone having to number them: what a folder imports is below it, and never imports it back.
   - `App.tsx` and the few files that start the site are at the top. They may import every folder, and no folder imports them.
   - Below them are the features, such as `bug-hunt` and `incidents`.
   - What two features need goes in a folder below both, named after what it holds, such as `code` or `difficulty`. There is no `shared` or `common` folder, because everything would fit in it.
   - The files that sit in `web/src` itself are at the bottom. Any folder may import them, and they import none.
3. **When a lower folder needs something from a higher one, it's handed over**, as a prop, a child or an argument, by the code that knows both. When many components would only pass it on, it's a React context: one typed value with one hook or component that reads it, provided in `App.tsx`. `SuggesterContext`, which finds the next step after a page, is one. A context that several features read or add to would only hide the loop.
4. **Two files never import each other in a loop**, because one of them then runs before the other is ready. A loop that's only for types is fine, because types are gone when the code runs. Between folders types do count: a folder that needs another one's types still changes when they do.
5. **`pnpm lint` checks all of this** with [dependency-cruiser](https://github.com/sverweij/dependency-cruiser). The rules are in `tools/modules/rules.ts`, each with its reason, which is printed when it's broken. Tests may import whatever they check.
6. **Nothing is let off.** The 32 folders started on a list that could only get shorter, so that the check could begin before they were apart. The last one came off it with DEB-406, and the list is gone.

We considered splitting the site into packages. A package can't import one that it doesn't list, but that adds 50 manifests and a build order to one site that's released as a whole, and it wouldn't have untangled anything.

We also considered an `index.ts` for each feature that lists what others may use. It hides which file is needed, and one import can then pull a whole feature into a page's download, which has a size budget.

ESLint's own `no-restricted-imports` could guard the four areas. It looks at one file at a time, so it can't see a loop.

## Consequences

- A new folder is free of loops from its first commit, and lint names the imports that would tie it into one.
- Code that two features share has to be moved down before the second one uses it. That's a little more work than importing it from where it is.
- A page that's shown without `App.tsx`, as in a component test, goes by its own list for the next step. `App.nextStep.test.tsx` opens pages through the app, so it fails when nothing provides the context.
- Lint takes about three seconds longer.

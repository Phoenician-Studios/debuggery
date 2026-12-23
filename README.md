# Debuggery

An arcade of short games that train the parts of coding AI is wearing down: reading, debugging and reviewing code.

The first game is **Bug Hunt**: read a short program and a bug report, spend Probes to see what really happened, then name the faulty line and the fix. Each Level is also a small real project you can fix in your own editor (the Workbench). See [GLOSSARY.md](GLOSSARY.md) for the terms and [docs/adr](docs/adr) for the decisions.

## Commands

Needs Node 22.18+ and pnpm (`corepack enable`).

| Task                              | Command                                                         |
| --------------------------------- | --------------------------------------------------------------- |
| Install                           | `pnpm install`                                                  |
| Dev server                        | `pnpm dev`                                                      |
| Typecheck, lint, format, tests    | `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` |
| Build the static site             | `pnpm build` (output in `dist/`)                                |
| Deploy to Cloudflare              | `pnpm run deploy`                                               |
| Record or check every Level       | `pnpm levels:record`, `pnpm levels:check`                       |
| Practise a Level in the Workbench | `pnpm workbench list`, see below                                |

## The Workbench

The Workbench is the same bug as a real project, fixed in your own editor, the way a live-coding interview works. Java Levels need JDK 21 and Maven.

1. `pnpm workbench start <id>` copies the Level into `.workbench/<id>/project` and starts the clock.
2. Read the bug report, run the tests (`mvn test` or `node --test`), find the bug and fix it.
3. Add a regression test in a new test file. It should fail without your fix.
4. `pnpm workbench check <id>` runs your code against the Hidden tests, replays your new test on the buggy code to see if it catches the bug, and then shows the reference fix and notes.
5. Stuck? `pnpm workbench reveal <id>`. Start over with `start <id> --fresh`.

## Hosting

The site is static files only, served as Cloudflare Workers static assets with no Worker code, so it stays on the free plan. `main` is the live site, and every other branch gets its own preview address, which is how we stage a change ([0004](docs/adr/0004-one-worker-with-a-preview-per-pull-request.md)). Cloudflare builds both from GitHub.

To set it up from nothing, sign in to the debuggery Cloudflare account, open Workers & Pages, choose Create, then Import a repository. Give Cloudflare's GitHub app access to this repo only, and use these settings:

| Setting               | Value                                                      |
| --------------------- | ---------------------------------------------------------- |
| Worker name           | `debuggery` (has to match `wrangler.jsonc`)                |
| Production branch     | `main`                                                     |
| Build command         | `pnpm build`                                               |
| Deploy command        | `npx wrangler deploy`                                      |
| Preview command       | `npx wrangler preview`                                     |
| Enable Preview Builds | On (Settings > Build > Branch control)                     |
| Variables and secrets | None. Node and pnpm versions come from files in this repo. |

A branch needs the `previews` block from `wrangler.jsonc` for its preview to build, so merge `main` into any branch that predates it.

To deploy the live site from your own machine instead, run `pnpm wrangler login`, then `pnpm run deploy`.

## How a Level is built

Each Level lives in `levels/<id>/`:

| Path              | What it is                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| `level.json`      | Title, Bug report, which files to show, the Fix options, the explanation and best-practice notes |
| `project/`        | A small runnable project with the bug and a Visible test that reproduces it                      |
| `fixes/<fix-id>/` | Files that replace project files to apply one Fix option                                         |
| `hidden/`         | Hidden tests, copied in when a fix is checked                                                    |

Two marker comments in `project/` sources are stripped before anyone sees the code:

- `// @fault` at the end of the faulty line.
- `// @probe <id> "<label>": <expression>` on its own line. The Probe is shown on the next code line and records the expression's value each time the program reaches it, just before that line runs.

`pnpm levels:record` copies each Level to a temporary folder and runs its real tests (`node --test` or `mvn test`). It fails unless the Visible tests fail on the buggy code, the correct Fix option passes the Visible and Hidden tests, and every other Fix option still fails. Then it runs the code once more with the Probes switched on and writes `web/src/levels/recordings/<id>.json`, the only thing the site reads.

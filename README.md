# Debuggery

An arcade of short games that train the parts of coding AI is wearing down: reading, debugging and reviewing code.

The first game is **Bug Hunt**: read a short program and a bug report, spend Probes to see what really happened, then name the faulty line and the fix. Each Level is also a small real project you can fix in your own editor (the Workbench). See [GLOSSARY.md](GLOSSARY.md) for the terms and [docs/adr](docs/adr) for the decisions.

## Commands

Needs Node 22.18+ and pnpm (`corepack enable`).

| Task                           | Command                                                         |
| ------------------------------ | --------------------------------------------------------------- |
| Install                        | `pnpm install`                                                  |
| Dev server                     | `pnpm dev`                                                      |
| Typecheck, lint, format, tests | `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` |
| Build the static site          | `pnpm build` (output in `dist/`)                                |
| Deploy to Cloudflare           | `pnpm run deploy`                                                   |

## Hosting

The site is static files only, served as Cloudflare Workers static assets with no Worker code, so it stays on the free plan. Two ways to deploy:

- **Workers Builds (recommended):** in the Cloudflare dashboard, Workers & Pages > Create > Import a repository, pick this repo, set the build command to `pnpm build` and the deploy command to `npx wrangler deploy`. Every push to `main` then deploys.
- **From your machine:** `pnpm wrangler login`, then `pnpm run deploy`.

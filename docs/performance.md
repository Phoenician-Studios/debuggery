# How much the site downloads

The home page may download **125 kB** compressed before it can be used. That covers the page, its scripts and its styles. `pnpm build` prints the size and fails when it's over, so CI does too. The budget is `firstLoadBudgetKb` in `tools/site/firstLoad.ts`.

If a change goes over, look first for something the map doesn't need and load it on the page that does. Raise the budget only when the map itself needs the extra, and say why in the pull request.

Code that runs in the browser checks its data with `zod/mini`, which is 20 kB smaller than `zod`. Lint enforces that in `web/` and `shared/`. The checks that come up most are in `web/src/schemas.ts`.

## Measurements, 23 December 2026

Compressed scripts, from a production build in Chromium. Every page also loads 86 kB of fonts and about 6 kB of styles. Pages that show code load a 40 kB code font.

| Page                            | Scripts |
| ------------------------------- | ------- |
| The map                         | 125 kB  |
| A Level                         | 126 kB  |
| Learn, or one subject's lessons | 130 kB  |
| Problems                        | 127 kB  |
| A Problem, or a Lesson          | 327 kB  |

- Each Recording is its own file of 2 to 3 kB, downloaded when its Level opens. Its code is colored by the build, because the parsers that do it are 70 kB. Ten pretend Levels added 0.3 kB to the first load.
- Each Problem is its own file too, 4 to 8 kB before compression, downloaded when it opens. Ten pretend Problems added nothing to the first load and 1.4 kB, uncompressed, to the list. The editor makes up most of the rest.
- The first edit to a Problem downloads the type checker, another 1.1 MB.
- On an emulated phone (Pixel 7 screen, 4 times slower processor, 1.6 Mbit/s with a 150 ms delay), the home page's heading took 2.9 seconds to appear, the median of five visits.

Nobody has timed the site on a real phone yet. "Test the map" on `#/admin` measures how smoothly the map moves on whatever device opens it.

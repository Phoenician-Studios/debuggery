# How much the site downloads

The home page may download **125 kB** compressed before it can be used. That covers the page, its scripts and its styles. `pnpm build` prints the size and fails when it's over, so CI does too. The budget is `firstLoadBudgetKb` in `tools/site/firstLoad.ts`.

The map isn't part of it. Its code downloads in the background once the home page is on screen, or when someone opens a page in Bug Hunt.

If a change goes over, look first for something the home page doesn't need and load it on the page that does. Raise the budget only when the home page itself needs the extra, and say why in the pull request.

Code that runs in the browser checks its data with `zod/mini`, which is 20 kB smaller than `zod`. Lint enforces that in `web/` and `shared/`. The checks that come up most are in `web/src/schemas.ts`.

## Measurements, 23 December 2026

Taken before the home page existed, when the site opened on the map. Compressed scripts, from a production build in Chromium. Every page also loads 86 kB of fonts and about 6 kB of styles. Pages that show code load a 40 kB code font.

| Page                                     | Scripts       |
| ---------------------------------------- | ------------- |
| The map                                  | 116 kB        |
| A Level                                  | 119 kB        |
| Learn, or one subject's lessons          | 132 kB        |
| Problems                                 | 119 kB        |
| A lesson or data structure page, to read | 132 to 148 kB |
| The same, with TypeScript you can change | 280 kB        |
| A Problem                                | 348 kB        |

- The editor is 148 kB. A lesson shows its text and colored code first and downloads the editor afterwards. On the phone described below, a lesson could be read after 2.1 seconds instead of 3.7, and its editor was ready after 3.5. The build parses and colors the code of every lesson and data structure page, so readers don't download the parsers.
- Each Recording is its own file of 2 to 3 kB, downloaded when its Level opens. Its code is colored by the build, because the parsers that do it are 70 kB. Ten pretend Levels added 0.3 kB to the first load.
- Each Problem is its own file too, 4 to 8 kB before compression, downloaded when it opens. Ten pretend Problems added nothing to the first load and 1.4 kB, uncompressed, to the list. The editor makes up most of the rest.
- The first edit to a Problem downloads the type checker, another 1.1 MB.
- On an emulated phone (Pixel 7 screen, 4 times slower processor, 1.6 Mbit/s with a 150 ms delay), the home page's heading took 2.9 seconds to appear, the median of five visits.

Nobody has timed the site on a real phone yet. "Test the map" on `#/admin` measures how smoothly the map moves on whatever device opens it.

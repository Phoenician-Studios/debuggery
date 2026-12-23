# Season Planner

You've joined the team that builds Season Planner, the tool Fernhill Outfitters' product team uses to plan each season's range: the styles, their colourways, what each one costs to make and how many to buy.

It's a small TypeScript codebase with no framework. Run the tests with `node --test`. They all pass, which tells you something about the tests.

You have about an hour. Three bugs came in this week, and product wants one feature. Do them in whatever order you like. For each bug, add a test that fails before your fix. Write tests for the feature too.

## Bugs

**1. The buy summary breaks when a colourway has no sizes yet** (from Priya, buying)

> I added a new colourway, Charcoal, to the Ridge Fleece before we'd agreed the size split, and now the buy summary page won't load for anyone. The server log shows a TypeError coming from `totalUnits`. Taking Charcoal off fixes it.

**2. The suggested wholesale price misses our margin** (from Tomasz, merchandising)

> Ridge Fleece costs $20.00 to make. I set a 60% target margin and Season Planner suggested $32.00. But at $32 we keep $12, which is 37.5% of the price, not 60%. For 60% it should be $50. The margin column on the same page shows 37.5%, so the two parts of the tool disagree.

**3. "Recently added" shows the wrong styles** (from Aiko, design)

> The Recently added panel on the dashboard is usually right when the server has just restarted. Once anyone opens the catalogue page, it starts showing whichever styles come last alphabetically instead of the ones we just added.

## Feature: carry a style over into a new season

Most of a new season is last season's styles with tweaks. Today the team retypes them. Build `Catalog.carryOver(styleId, season)`:

- It adds a new style to the catalogue and returns it. The new style has its own id, the same name, bill of materials and colourways, the new `season`, a status of `draft`, and `carriedOverFrom` set to the original's id.
- Colourways that were `dropped` aren't carried over.
- The two styles are independent: editing the new style's colourways, size runs or bill of materials must never change the original, and the original stays exactly as it was.
- Carrying over into the style's own season is a mistake, so it throws. So does a style id that doesn't exist.

When you're done, run `pnpm workbench check season-planner` from the Debuggery folder.

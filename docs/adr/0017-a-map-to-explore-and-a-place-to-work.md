# 0017: A map to explore, and a place to work

Status: Accepted (2026-12-23)

## Context

The site grew one section at a time, and each section brought its own corners, shades and ways to mark what's selected. Cream was the color of buttons, links, chosen filters and the current step all at once, so it no longer said what to do next. The result looked like several small sites, and more like a puzzle game than a place to practice engineering.

## Decision

The site has two looks that share one set of colors.

- **Exploring** uses the galaxies: the map, the home page and progress.
- **Working** looks like the tools engineers use: Levels, incidents, Blueprints, Problems and lessons. Flat panels, code, tables and logs, with no pictures behind them.

The shared colors and corners are variables at the top of `web/src/styles.css`.

- Cream is for the one thing to do next, and for links.
- Violet is for what's chosen, and for keyboard focus.
- Green and red mean passed and failed, and always come with a word or a sign.
- Star colors belong to difficulty and nothing else.
- Buttons and fields have small corners, and panels slightly larger ones. Nothing is pill-shaped.

Stylesheets use the variables. A color of its own is fine where it carries meaning in one place, such as code or the curves on the Big O pages.

## Consequences

- A new color goes into `styles.css`, and `web/src/colors.test.ts` checks that text in it can be read on every panel.
- The sky on the map is drawn on the page's background color. The same test keeps the two equal.
- Changing the look of the whole site is mostly one edit, and a bad edit there shows everywhere.

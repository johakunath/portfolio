# Backlog

What is open, who does it, and what is done. Tick an item when it lands on `main` and move it to
Done with the date. Why things are the way they are: `docs/INTENT.md`.

## Status

Live on GitHub Pages from `main` and launched on 2026-12-15 (no `noindex` any more). Empty slots
are left out of the page and marked with HTML comments in `index.html` that point here.

## Content (Johannes)

- [ ] Read the German version once (switch DE top right) and send corrections
- [ ] Cases 2 and 3
- [ ] Reunion 2027: link switched off until Johannes says it may go live again (then set `url` to https://johakunath.github.io/reunion-2027/ and clear `note`)
- [ ] Public links for Winzig im Altbau and Recipe Compass (Recipe Compass is on GitHub Pages already, see its repo; decide whether it may be linked)
- [ ] Check on the live page, desktop, tablet and phone: turning the box with a finger, accessory sizes, turquoise shade

## Captures

Status per project and the how-to: `docs/CAPTURES.md`. Nothing open.

## Launch

- [ ] Johannes adds the link to his LinkedIn About and Featured sections

## Later


- [ ] Idea: draw the shelf section as a real shelf, with the projects standing on its boards
- [ ] Archive page with portfolio versions 1 and 2
- [ ] Monthly link check
- [ ] GitHub profile README with a link to the site, after launch
- [ ] Maybe: visitor counts with Cloudflare Web Analytics (Johannes creates the site in Cloudflare and
  sends the token, agent adds the snippet). Research 2026-12-18: GitHub's repo Traffic page does not
  count Pages visits. Without any script: Google Search Console (search clicks only, needs a
  verification file) and LinkedIn post stats. With a snippet: Cloudflare Web Analytics (free, no
  cookies, one script from Cloudflare) or GoatCounter (free, no cookies, can count with an image).
  Either one breaks the "no trackers" rule in `AGENTS.md`, so change that rule with it, and
  consider a short privacy note

## Done

- 2026-12-18: Closing line no longer mentions a role (EN and DE); job-search wording removed from `docs/INTENT.md`. German check `tools/i18n/check.mjs`, run by a Claude Code hook before every commit
- 2026-12-15: German review round: wording, logo strip in one row, case title breaks cleanly, tab title, Body Explorer tag, Wärmewende note removed
- 2026-12-15: German version with a DE/EN switch top right (English default, choice remembered); LinkedIn and GitHub logos in the menu; menu items "Work Case" and "AI projects shelf", shelf heading "AI projects shelf"
- 2026-12-15: Launch: `noindex` removed. Headline "multiple modes", companies newest first under "One industry, four different companies", Vessel linked at bottlesort.vercel.app, Reunion link off, "Why this way" slot removed
- 2026-12-15: Link preview picture (`assets/og.jpg`, made by `tools/capture/og.mjs`); all project links checked
- 2026-12-15: Quote from Andre Heeg above the closing buttons; still for Rentenlücke from invented data
- 2026-12-15: Second round on the tile sentences; Wertsteigerung estimator shows as Appreciation estimator
- 2026-12-15: Stills and clips for Body Explorer, Reunion 2027, Utility Tracker and the finance dashboard (demo data only, "Demo-Daten" badge in every frame). Sanierungsfahrplan Kompakt recaptured with its new name, after the rename inside the app
- 2026-12-15: Wärmewende Tycoon version 2 (3D) is online at its own URL and linked from the tile, with the note "In review". Version 1 stays online unchanged
- 2026-12-15: Interview about the projects: new tile sentences, tool names allowed outside work projects. New tiles for Body Explorer, Reunion 2027, Utility Tracker and Rentenlücke. Toy Kart Racer is now Toy Racer
- 2026-12-15: Ruinenstadt Berlin from above: new still (the big clockwork robot at Alexanderplatz) and a new clip with four boss fights
- 2026-12-14: Clips for Ruinenstadt Berlin, Silicon Dawn, Toy Kart Racer and Winzig im Altbau, with new stills for all but Silicon Dawn. Filmed by scripts on the desktop PC, no recording by hand needed
- 2026-12-14: Tablet feedback: box starts turned right and follows a finger, items rearranged, only clips in the middle of the screen play on touch screens, LinkedIn and GitHub logos
- 2026-12-14: Feedback round on the page: company logos, years per company, nymoen strategieberatung added, coloured tags, one special sentence per project, Wärmewende Tycoon shows version 2
- 2026-12-14: The box follows the mouse anywhere on the page
- 2026-12-14: Real 3D figure and accessories in the box and on the accessory buttons (`figure3d.js`); flat pictures stay as the fallback. Berlin button became Travel
- 2026-12-13: Planning chat handed over: positioning, design rules and rejected directions in `docs/INTENT.md`; work case and backlog rules in `AGENTS.md`
- 2026-12-12: Stills for Recipe Compass and Toy Kart Racer; hover clips for nine projects (iSFP-Schnellcheck, Kiezradar, Contracting site, Betongold Tycoon, Wärmewende Tycoon, Ich will malen, Vessel, Wertsteigerung estimator, Recipe Compass). Capture scripts in `tools/capture/`
- 2026-12-12: Agent docs (`AGENTS.md`, `CLAUDE.md`), `docs/INTENT.md`, `docs/CAPTURES.md`
- 2026-12-12: "Where I'm most useful" reduced to four cards; legal questions listed
- 2026-12-12: Portfolio v3: collector's box page, shelf, capture prompt

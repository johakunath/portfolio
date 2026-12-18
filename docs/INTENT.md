# Intent

Why the page exists, who it is for and what it must say. Change a section here when the direction
changes; log the change under Decisions.

## Goal

A personal portfolio that shows what kind of product manager Johannes is, for his network, future
employers and possibly freelance work. It must not read like an active job search: colleagues see it.
Launched on 2026-12-15: live on GitHub Pages and open to search engines; the link goes on LinkedIn.

## Audience

Product leads, peers, colleagues, hiring managers and recruiters who open the link from LinkedIn and give it a minute
or two. They should leave knowing what kind of product manager Johannes is and that he builds
things himself.

## Message

- An end-to-end product manager in energy and technology, 10+ years, Berlin.
- Three modes: market translator (regulation, subsidies and unit economics into product
  decisions), product builder (builds first versions himself with agentic AI tools), adaptive
  generalist (a scale-up, a startup and a corporate, each needing a different job).
- Proof over claims: a work case and a shelf of side projects people can open.

Positioning:

- End-to-end product manager: discover, build, evaluate, improve.
- Knowing what customers need is the hard part. Building is the method: a working first version
  gets a decision sooner. The page sells the outcome, not the build.
- Division of labour: product answers the why and the what, engineers and designers answer the
  how. Never present Johannes as an engineer, or as a builder only.
- He wants to stay relevant across energy, electricity, proptech and other sectors. Nothing on the
  page may tie him to heating alone.
- Wording: "end-to-end product manager" and "agentic AI tools". Not "jack of all trades", not
  "vibe coding", not "AI product manager".

## Page, top to bottom

1. **Hero with the box:** a vinyl figure of Johannes in collector's packaging, with accessories
   (left: laptop, snowboard; right: headphones, controller, frying pan, suitcase). The box turns while
   scrolling, tilts towards the mouse, wherever it is on the page, and turns under a finger.
2. **What's in the box:** the three modes as cards.
3. **Company strip:** logos of Thermondo, Eigensonne, Techem, Elevion Energy and conenergy.
4. **Where I'm most useful:** four cards from discovery to a new product in a regulated market.
5. **Work case:** portfolio decarbonisation roadmap, without names or screenshots: three short rows with
   a symbol each, and a timeline. Keep the text short. Slots for cases
   2 and 3.
6. **The shelf:** side projects from `projects.js`, each a tile with a still that plays a short clip
   on hover, a coloured tag and one sentence on what makes it special.
7. **One field, four companies:** stage, years and role per company, oldest first.
8. **Accessories:** interests as buttons, each with its item from the box. The item turns on hover.
9. **Say hello:** LinkedIn and GitHub.

## Content rules

- Every claim has a proof on the page (the case, the shelf, the company section). The cards in "What's
  in the box" carry no proof lines.
- The work case never names the employer's customers, shows screenshots or adds numbers.
- Shelf tiles show the product in use: no start menus, no empty states, no tool badges.
- Private projects (finance dashboard) appear only with clearly invented demo data, or as a plain
  tile.

## Design rules

Settled; change only when Johannes asks.

- Palette: white ground, ink `#16161d`, turquoise `#2ec4b6` for the box and accents (yellow was
  rejected), coral for small accents only. The page is light and may be fun.
- Type: Newsreader for headlines, Barlow for body text. The name in the navigation is Barlow 600.
- The box: always turned slightly to the right at the top of the page, so that it reads as 3D at once.
  Straight in the middle of the screen, turned to the left as it leaves at the top. Smaller angle on
  phones. No item may hide another or stick out over the edge of the box when it is straight. The accessories
  have different sizes.
- Cards lift on hover, with an outline and a shadow.
- "Where I'm most useful" has four cards at most.
- No project counts anywhere, because the numbers change.
- The company section is headed "One field, four different companies". Never "the same job".
- On touch screens only the shelf clips in the middle third of the screen play. With a mouse: on hover.
- Shelf tags use the three bar colours of "What's in the box": coral for energy tools and concepts,
  turquoise for apps, ink for games.
- Tool names (Claude Code, Codex) appear in the "Product builder" card only. Never in the work
  case, the company section or the shelf tiles.
- Empty content slots are left out of the live page. No bracket placeholders.

## Rejected directions

Do not bring these back.

| Idea | Why it was rejected |
|---|---|
| Version 1: plain project list with a 3D toggle | Fine but forgettable |
| Version 2: thermal-camera hero with a building to retrofit | The heat theme said nothing about Johannes and tied him to heating; the cursor temperature read as a gimmick; thermal covers looked odd on games; too dark |
| 3D fly-through of the projects | Messy, hard to read |
| "How I work" as a linear process with handovers | He fits the process to each company; there is no fixed sequence |
| Six cards in "Where I'm most useful" | Too many. Dropped "teams that pull in different directions" (every product manager claims it) and "rules inside a tool" (repeats the Market translator card) |
| Tool or technology badges on project tiles | Uneven and not credible if some projects show them and the work case cannot |
| Concept A (editorial) and concept B (case file) | A was nothing special. B's case block and timeline were merged into concept C, the collector's box |

## Decisions

| Date | Decision | Why |
|---|---|---|
| 2026-12-12 | Version 3: collector's box page with a shelf of projects, stills and hover clips | Versions 1 and 2 and concepts A and B fell short; B's case block and timeline went into C (see Rejected directions). Versions 1 and 2 are to go on an archive page (backlog) |
| 2026-12-12 | "Where I'm most useful" has four cards | Six were too many; two cards repeated other claims (see Rejected directions, commit 92c9c18) |
| 2026-12-12 | Shelf captures are made by an agent from the project repos (`docs/CAPTURE-PROMPT.md`) | Repeatable, and nothing is deployed or changed in the projects |
| 2026-12-12 | 3D games (Ruinenstadt, Silicon Dawn) and the Godot racer get no clip from a cloud session | Software WebGL runs at about 4 fps; Godot needs a GPU. Clips come from the desktop PC |
| 2026-12-12 | Recipe Compass clip uses a stubbed AI answer with invented dishes | The suggestion step needs a paid OpenAI key; the rest of the flow is the real app |
| 2026-12-12 | Finance dashboard gets no still for now | It has no demo mode, and its data must never be public |
| 2026-12-12 | Fonts are self-hosted | A German site then sends no requests to Google |
| 2026-12-12 | The page carries `noindex` | Until the launch checklist in `TODO.md` is done |
| 2026-12-12 | The link goes on LinkedIn only after launch | Johannes adds it himself once the checklist is done |
| 2026-12-14 | The box holds a real 3D figure and 3D accessories that turn with it | The flat picture looked like cardboard when the box turned. It is still shown first and stays with reduced motion, data saver, no WebGL or a failed load |
| 2026-12-14 | The figure's head follows six toy-style pictures Johannes made of himself (front, sides, back, half-turned). An earlier version with a realistic face was dropped. Johannes then set jaw, chin, smile, hair and colours himself with sliders | The realistic one looked older and less like him. The pictures alone came out with a narrow, uneven jaw and no smile |
| 2026-12-14 | Controller instead of the notebook, suitcase instead of the Berlin tower, wooden dolls for family. The accessory buttons show the same 3D items instead of icons | Johannes' choice: the items stand for games, travel and family |
| 2026-12-14 | The box follows the mouse anywhere on the page, not only over the box | Johannes' request. The vertical tilt is small so the window does not cover the name |
| 2026-12-14 | No proof lines in the three cards; nymoen strategieberatung as fourth company; tags top right in the bar colours; one special sentence per project | Johannes' feedback on the live page |
| 2026-12-14 | Wärmewende Tycoon shows only version 2 (3D), without a link until it is online | Johannes' request. Version 1 stays online but is no longer linked |
| 2026-12-14 | The box starts turned right and follows a finger; items rearranged; clips on touch screens play only in the middle of the screen; two subtitles shortened | Johannes' test on the tablet: the box looked flat at first, the left side was crowded, and all clips moved at once |
| 2026-12-14 | Clips of the 3D games are filmed by scripts, picture by picture, with a staged camera. Only the games' own places, models and effects are shown | Johannes does not have to play or record, and each clip can be made again. Replaces the plan of 2026-12-12 to record them by hand |
| 2026-12-14 | 3D runs on a trimmed, self-hosted three.js (163 KB compressed) instead of `<model-viewer>` | Smaller, no outside requests, and the page itself still needs no build step |
| 2026-12-15 | Ruinenstadt Berlin is shown from above: still and clip are boss fights with crowds, the still at Alexanderplatz. The robots' hammer-and-sickle plate stays out of the pictures | Johannes' choice from six options: the game looks worse from low or flat angles. The emblem could be misread on a job portfolio |
| 2026-12-15 | Tile sentences may name tools and models (Blender, Looker Studio, Claude Fable 5.2), except on projects made for work | Johannes: they show his stack. Work projects stay without, because the tools are not cleared there |
| 2026-12-15 | iSFP tile leaves out the management demo and what followed from it | That story leads to the work case, which stays generic |
| 2026-12-15 | Four more tiles: Body Explorer, Reunion 2027, Utility Tracker, Rentenlücke. Private ones show "Private" | Johannes' choice. Private apps with real financial data need a demo mode before any picture |
| 2026-12-15 | English stays the default language; a German version is on the backlog | Most readers and the LinkedIn profile are English. Many people in the energy and housing sector prefer German |
| 2026-12-15 | Finance dashboard: only expense views in stills and clips, never income | Johannes does not want income shown, not even invented |
| 2026-12-15 | Tile says "Appreciation estimator"; the app itself keeps "Wertsteigerung Estimator" | Johannes: English on the page, no Denglish; renaming the app is not worth it |
| 2026-12-15 | No legal notice and no privacy page for now | Johannes' decision: he takes the risk. A legal notice would put a postal address and an e-mail into a public repository for good |
| 2026-12-15 | No "what I learned" sentence per company | The page focuses on the AI projects; the CV stays on LinkedIn |
| 2026-12-15 | Quote from Andre Heeg (Head of Sales at Thermondo, Johannes' manager there) above the closing buttons | Thermondo was the longest and most formative role |
| 2026-12-15 | Company logos stay without asking the companies | Johannes' decision |
| 2026-12-15 | Launch: `noindex` removed, without a legal notice and without the "Why this way" row in the work case | Johannes' decision |
| 2026-12-15 | Headline says "multiple modes" instead of "three modes"; the three cards stay | Johannes' wording |
| 2026-12-15 | Company section: "One industry, four different companies", newest first | nymoen was consulting, not product, but in the same industry |
| 2026-12-15 | Reunion 2027 tile without link for now | Johannes switches it on when the group is ready |
| 2026-12-15 | German version with an EN/DE switch in the menu; English stays the default, the choice is kept in the browser (localStorage). The quote stays in English | Many people in the energy and housing sector prefer German. A quote is not translated |
| 2026-12-15 | German text avoids "du" and "Sie" ("Kontakt", "Nachricht auf LinkedIn") | Neither form fits every reader |
| 2026-12-15 | Menu: "Work Case" and "AI projects shelf", with LinkedIn and GitHub logos | Johannes' wording |
| 2026-12-15 | Browser tab title is just "Johannes Kunath" | Johannes' request |
| 2026-12-15 | German review: "Product Builder" and "Market Translator" stay English, "Adaptiver Generalist", "Utility-App", "Games"; Body Explorer is tagged Education, for kids and grown-ups | Johannes' review of the live German page |
| 2026-12-15 | The second "Where I'm most useful" card says Johannes makes decisions that management signs off | Management approves; the decision is his |
| 2026-12-18 | Closing line "Happy to talk about product, energy and building with AI" instead of "For a role, a project or a product question"; no job-search wording on the page or in the repo docs | Colleagues see the page. Open to offers is fine, looking unhappy is not |
| 2026-12-18 | German check as a local script plus a Claude Code hook, not a GitHub Action | No GitHub Actions on this site; a check before each commit catches it earlier |
| 2026-12-18 | No visitor tracking for now; Cloudflare Web Analytics is on the backlog | Not a product. Search Console and LinkedIn post stats give a rough idea without a script |

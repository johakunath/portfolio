# Intent

Why the page exists, who it is for and what it must say. Change a section here when the direction
changes; log the change under Decisions.

## Goal

A personal portfolio for the job search as a product manager, and later possibly freelance work.
The link goes on LinkedIn once the launch checklist in `TODO.md` is done. Until then the page is
live on GitHub Pages but hidden from search engines (`noindex`).

## Audience

Hiring managers, recruiters and product leads who open the link from LinkedIn and give it a minute
or two. They should leave knowing what kind of product manager Johannes is and that he builds
things himself.

## Message

- An end-to-end product manager in energy and technology, ten years, Berlin.
- Three modes: market translator (regulation, subsidies and unit economics into product
  decisions), product builder (builds first versions himself with agentic AI tools), adaptive
  generalist (a scale-up, a startup and a corporate, each needing a different job).
- Proof over claims: a work case and a shelf of side projects people can open.

## Page, top to bottom

1. **Hero with the box:** a vinyl figure of Johannes in collector's packaging, with accessories
   (notebook, snowboard, headphones, frying pan, laptop, a tower for Berlin). The box turns while scrolling.
2. **What's in the box:** the three modes as cards.
3. **Company strip:** Thermondo, Eigensonne, Techem, Elevion Energy (names as text until the logos
   arrive).
4. **Where I'm most useful:** four cards from discovery to a new product in a regulated market.
5. **Work case:** portfolio decarbonisation roadmap, without names or screenshots. Slots for cases
   2 and 3.
6. **The shelf:** side projects from `projects.js`, each a tile with a still that plays a short clip
   on hover.
7. **One field, three companies:** stage and role per company.
8. **Accessories:** interests as chips.
9. **Say hello:** LinkedIn and GitHub.

## Content rules

- Every claim has a proof on the page (a card's proof line, the case, the shelf).
- The work case never names the employer's customers, shows screenshots or adds numbers.
- Shelf tiles show the product in use: no start menus, no empty states, no tool badges.
- Private projects (finance dashboard) appear only with clearly invented demo data, or as a plain
  tile.

## Decisions

| Date | Decision | Why |
|---|---|---|
| 2026-12-12 | Version 3: collector's box page with a shelf of projects, stills and hover clips | Reason not written down. Versions 1 and 2 are to go on an archive page (backlog) |
| 2026-12-12 | "Where I'm most useful" has four cards | Commit 92c9c18; the reason was not written down |
| 2026-12-12 | Shelf captures are made by an agent from the project repos (`docs/CAPTURE-PROMPT.md`) | Repeatable, and nothing is deployed or changed in the projects |
| 2026-12-12 | 3D games (Ruinenstadt, Silicon Dawn) and the Godot racer get no clip from a cloud session | Software WebGL runs at about 4 fps; Godot needs a GPU. Clips come from the desktop PC |
| 2026-12-12 | Recipe Compass clip uses a stubbed AI answer with invented dishes | The suggestion step needs a paid OpenAI key; the rest of the flow is the real app |
| 2026-12-12 | Finance dashboard gets no still for now | It has no demo mode, and its data must never be public |

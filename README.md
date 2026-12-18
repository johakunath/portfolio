# Portfolio

Personal site of Johannes Kunath. Static files, no build step, served by GitHub Pages from the
`main` branch.

| File | What it holds |
|---|---|
| `index.html` | All page content |
| `styles.css` | Styles. Fonts are self-hosted in `assets/fonts/` (Barlow and Newsreader, SIL Open Font License) |
| `projects.js` | The shelf: one entry per project, with still, clip and link |
| `main.js` | Renders the shelf and turns the box with the scroll and the mouse |
| `figure3d.js` | The 3D figure and items, shown once they have loaded |
| `assets/` | Box figure and accessories, project stills, clips, logos |
| `TODO.md` | Backlog: open items, who does them, what is done |
| `AGENTS.md` | Guide and rules for AI coding agents (`CLAUDE.md` imports it) |
| `docs/INTENT.md` | Goal, audience, page concept, decisions |
| `docs/CAPTURES.md` | Stills and clips per project: status and how they are made |
| `docs/CAPTURE-PROMPT.md` | Prompt for an AI coding agent to make stills and teaser clips |
| `tools/capture/` | Scripts that make the captures (development only) |
| `tools/figure/` | Check for the 3D figure (development only) |
| `tools/i18n/` | Check that every English text has its German one (development only) |

To add a project, add one entry to `projects.js`. To preview locally, serve the folder with any
static web server.

Rules for anyone editing, human or agent, are in `AGENTS.md`. The short version: no tracking, no
external fonts or scripts, no tool badges on project tiles, and the work case stays without names,
screenshots or numbers beyond the ones already on the page.

# Agent guide

For any AI coding tool (Claude Code, Codex, Cursor, …). Read this first; together with the files it
points to, it replaces a handover. `CLAUDE.md` imports this file.

## What this is

Johannes Kunath's personal portfolio: one static page (HTML, CSS, a little JavaScript, no build
step; one self-hosted library, for the 3D figure), served by GitHub Pages from `main`. It is live
and launched (indexed by search engines since 2026-12-15). Why it exists and what it must say: [docs/INTENT.md](docs/INTENT.md).

## Read order (stop when you have enough)

1. This file.
2. [TODO.md](TODO.md): the backlog. What is done, what is open, who does it.
3. The doc for your task: [docs/INTENT.md](docs/INTENT.md) for copy, structure or design;
   [docs/CAPTURES.md](docs/CAPTURES.md) for project stills and clips.
4. Only the code you touch. The whole site is six files.

## Files

| Path | What it holds |
|---|---|
| `index.html` | All page content. Open slots are HTML comments that point to `TODO.md` |
| `styles.css` | Styles. Fonts are self-hosted in `assets/fonts/` (Barlow, Newsreader; SIL OFL) |
| `projects.js` | The shelf: one entry per project (title, text, kind, still, clip, link, repo) |
| `i18n.js` | Language switch EN/DE: the German page text, tag and note labels. German tile text is the `de` field in `projects.js` |
| `main.js` | Renders the shelf, plays a clip on hover (on touch screens: in the middle of the screen), turns the box with the scroll, the mouse and a finger |
| `figure3d.js` | The 3D figure and items in the box and on the accessory buttons: load after the page, then replace the flat pictures. How it works is explained at the top of the file |
| `assets/box/` | Figure and accessories: `figure.glb` and `items.glb` in 3D, one flat `.webp` per object as the fallback |
| `assets/lib/` | Trimmed three.js for `figure3d.js`, with its license. Rebuild steps: `tools/figure/lib-entry.js` |
| `assets/shots/`, `assets/clips/` | Project stills (960x600 JPEG) and hover clips (960x600 MP4) |
| `assets/logos/` | Company logos for the strip |
| `docs/INTENT.md` | Goal, audience, page concept, content rules, decision log |
| `docs/CAPTURES.md` | Capture status per project, how captures are made, what to watch out for |
| `docs/CAPTURE-PROMPT.md` | Self-contained prompt for an agent that makes stills and clips |
| `docs/captures-sheet.jpg` | Contact sheet of the last capture run |
| `docs/figure3d-sheet.jpg` | The 3D figure in the box at desktop and phone size |
| `tools/capture/` | Playwright and ffmpeg scripts that made the captures. Dev only, never loaded by the page |
| `tools/figure/` | Check script for the 3D figure and the list of library parts. Dev only |
| `tools/i18n/` | German check: every English text has a German one, and changed together. Dev only |
| `.githooks/commit-msg` | Runs the German check on every commit and stops it on failure. Active after `git config core.hooksPath .githooks` |
| `.claude/settings.json` | Claude Code: switches the git hooks on at session start |

## Rules

- Static site: no build step, no framework, no npm dependencies for the page itself. The only
  library is the self-hosted `assets/lib/three-figure.min.js`. No external fonts, scripts or trackers. No
  GitHub Actions (none exist; keep it that way).
- Public repository: no personal data beyond what the page already shows. No e-mail addresses,
  street addresses, phone numbers, keys or tokens in code, docs, images or commits.
- The work case stays without company or customer names, screenshots or numbers beyond those
  already on the page.
- The work case is described generically. Never add product names, partner or vendor names,
  comparisons with other tools, or anything about how it was built beyond "AI-assisted". If a
  request would add any of these, stop and ask Johannes.
- No tool or technology badges on project tiles.
- Positioning and design are settled in `docs/INTENT.md` (Message, Design rules, Rejected
  directions). Do not reopen them unprompted.
- Page copy is English (the default) and German (switch top right), plain and short. No em dashes,
  no filler phrases. Change one language, change the other: page text in `i18n.js`, tiles in `projects.js`.
  Both go in the same commit: git checks it (`tools/i18n/check.mjs`). Any agent other than Claude Code
  runs `git config core.hooksPath .githooks` once per clone. If German truly needs no change, put
  `i18n-ok: <key>` in the commit message.
- No wording that signals a job search ("for a role", "open to work", "looking for"): colleagues
  read the page. This holds for the docs in this public repository too.
- Mockup first: before a new section, layout or visual whose form is not settled, show a quick SVG
  mockup with example content in the chat and let Johannes choose. Routine edits need none.
- Captures follow the privacy rules in `docs/CAPTURE-PROMPT.md` (demo data only for the finance
  dashboard, no Betongold start screen, no real names or addresses in any frame).
- Keep facts in one place: backlog in `TODO.md`, reasons in `docs/INTENT.md`, capture status in
  `docs/CAPTURES.md`. Move text instead of copying it.

## Working with the owner

- Johannes is not a programmer. Make every code, config and git change yourself; give him steps
  only on websites (GitHub). Never ask him to use a terminal.
- Branch per change, one pull request. Open it as a draft, set it to ready when done: that starts
  the Codex review. Fix its findings in one push without a new review. Johannes merges unless he
  asked you to.
- `TODO.md` is the only backlog for the page. The LinkedIn profile and posts are handled outside
  this repository; do not track them here.
- On Johannes' desktop PC: at most three background agents, and only one of them runs tests,
  headless-browser captures or GPU jobs at a time.
- At the end of a session: update `TODO.md` (tick or remove done items, add new ones with an owner)
  and, if something was decided, the decision log in `docs/INTENT.md`.

## Checking a change

There are no tests. Serve the folder and look at it:

```sh
python3 -m http.server 8000          # then open http://127.0.0.1:8000
node tools/capture/shelf.mjs         # headless check: no failed requests, a clip plays on hover
node tools/figure/check.mjs          # 3D figure at desktop and phone size, and its fallbacks (needs a GPU)
node tools/i18n/check.mjs            # German text complete and changed together with the English
```

Look at desktop width and at a phone width (about 390 px) for any layout change.

## Common jobs

- **Add a project to the shelf:** one entry in `projects.js`. Still and clip specs are in the
  header comment of that file; make them with `tools/capture/` (see `docs/CAPTURES.md`).
- **Swap in company logos:** files into `assets/logos/`, then follow the comment above the company
  strip in `index.html`.
- **Launch:** the checklist under "Before the link goes on LinkedIn" in `TODO.md`.

## Review guidelines

- Flag any change to English page text (`index.html`, `desc`/`special` in `projects.js`) without the
  matching German change (`i18n.js`, `de` in `projects.js`), unless the commit says `i18n-ok`.
- Flag wording that signals a job search, and anything that breaks the rules above.

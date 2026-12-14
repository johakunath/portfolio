# Capture prompt: screenshots and teaser clips for the shelf

Paste the block below into Claude Code (cloud or desktop) or Codex, in a session that has this
repo plus the project repos listed in `projects.js`. Or just say: "Follow docs/CAPTURE-PROMPT.md".

---

You are working in the repo `johakunath/portfolio`, a static site (no build step). The shelf on
the page is rendered from `projects.js`. Your job: give every project a cover still and, where it
works, a short teaser clip, then open one pull request.

## What to produce

For each entry in `projects.js` that has a `repo`:

| File | Spec |
|---|---|
| `assets/shots/<slug>.jpg` | 960x600, JPEG quality about 82, under 150 KB. Shows the product in use, not a start menu or an empty state |
| `assets/clips/<slug>.mp4` | 960x600, H.264, yuv420p, 6 to 8 seconds, no audio track, `-movflags +faststart`, under 1.2 MB. Shows one real interaction: a game being played, a form filled in and a result appearing |

Then set `shot` and `clip` for that entry in `projects.js`. Leave `clip: ''` if you could not make
a good one. Do not change titles, descriptions, order or any other file's copy.

Priority: what `docs/CAPTURES.md` lists as open, in its order. Existing stills may stay as they
are. Reuse the scripts in `tools/capture/` (one per project, shared helpers in `lib.mjs`) and the
learnings in `docs/CAPTURES.md`; add a script for any new project and update its status table.

## How to capture

1. Use the project repo from this session. If a repo from `projects.js` is not available, ask for
   it once, then skip that project and say so in the report.
2. Run the app locally inside the session. Static `index.html`: serve the folder with a local web
   server. Vite or similar: install, build with a relative base, serve the build output.
   Read the project's README first. Do not deploy anything and do not touch the project repos.
3. Drive it with Playwright and headless Chromium at a 960x600 viewport. Script real input
   (clicks, keys) so the clip shows the product doing something.
4. Record with Playwright video or by saving frames at a fixed interval, then encode with ffmpeg.
5. 3D and WebGL games: start Chromium with software rendering
   (`--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`). If the result
   runs below about 15 frames per second or shows rendering faults, do not ship the clip. Make
   the still only and mark the project "needs capture on the desktop PC" in the report. On that PC,
   film the game picture by picture instead (`docs/CAPTURES.md`).
6. Open every still and at least three frames of every clip and look at them before you commit.

## Privacy rules, no exceptions

- Capture only from the repos named in `projects.js`. Never open, capture or mention any other
  private repo.
- Finance dashboard: capture only if the app has a demo mode or sample data that is clearly
  invented. Never real account data, also not blurred. If there is no demo data, skip it.
- Betongold Tycoon: do not show the start screen with the preset household figures. Capture
  gameplay or a property listing instead.
- No real names, e-mail addresses, street addresses, API keys or tokens in any frame. If one is
  visible, pick another screen.
- Do not add tool or technology badges to the tiles.

## Delivery

- Work on a branch named `captures` and open one pull request. Put a contact sheet (all new
  stills in one image) and this table in the description:

  | Project | Still | Clip | Note |
  |---|---|---|---|

- Do everything inside this session. Do not add GitHub Actions workflows.
- Do not edit `index.html`, `styles.css` or `main.js`. If a clip needs a code change to play,
  describe it in the pull request instead.

# Captures: stills and clips for the shelf

Status of every shelf tile and how its media were made. The specs (size, length, codec, file size)
are in the header of `projects.js` and in `docs/CAPTURE-PROMPT.md`; the privacy rules are in the
prompt. Last run: 2026-12-15, desktop PC, Ruinenstadt Berlin (`ruin`) again from above. Before that, 2026-12-14,
the five 3D games (`ruin`, `chip`, `kart`, `winzig`, `waerme`); contact sheet of that run, with the old
Ruinenstadt shots, in `docs/captures-sheet.jpg`. All others: 2026-12-12, cloud session.

## Status

| Project (slug) | Still | Clip | Script | Open |
|---|---|---|---|---|
| Sanierungsfahrplan Kompakt, formerly iSFP-Schnellcheck (`isfp`) | yes | yes, 7.6 s | `isfp.mjs` | |
| Köpenick Kiezradar (`radar`) | yes | yes, 7.2 s | `radar.mjs` | Feed changes daily: check frames for personal names on every re-capture |
| Ruinenstadt Berlin (`ruin`) | yes | yes, 6.1 s | `ruin.mjs`, `ruin-page.js` | Needs a GPU |
| Silicon Dawn (`chip`) | yes | yes, 7.0 s | `chip.mjs` (clip only) | Needs a GPU |
| Contracting concept site (`contract`) | yes | yes, 6.7 s | `contract.mjs` | |
| Betongold Tycoon (`beton`) | yes | yes, 8.0 s | `beton.mjs` | |
| Wärmewende Tycoon (`waerme`) | yes, version 2 | yes, 8.0 s, version 2 | `waerme.mjs` | Needs a GPU and the local folder `WaermewendeTycoon2` |
| Ich will malen (`malen`) | yes | yes, 8.0 s | `malen.mjs` | |
| Vessel (`vessel`) | yes | yes, 8.0 s | `vessel.mjs` | |
| Wertsteigerung estimator (`value`) | yes | yes, 7.3 s | `value.mjs` | |
| Recipe Compass (`recipe`) | yes | yes, 8.0 s | `recipe.mjs` | AI answer is stubbed (see below) |
| Winzig im Altbau (`winzig`) | yes | yes, 6.6 s | `winzig.mjs`, `WinzigFilm.cs` | Needs a GPU, Unity and the local folder `Winzig im Altbau` |
| Toy Racer (`kart`) | yes | yes, 6.6 s | `kart.mjs`, `kart-studio.gd` | Needs a GPU and Godot |
| Body Explorer (`body`) | no | no | | Public, tablet app |
| Reunion 2027 (`reunion`) | no | no | | Public. Keep classmates' names and votes out of frame |
| Utility Tracker (`utility`) | no | no | | Private repo. Shows only our own meter readings: Johannes is fine with that |
| Finance dashboard (`finance`) | no | no | | Needs a demo mode with invented data first, built in its own repo (session running 2026-12-15) |
| Rentenlücke (`pension`) | no | no | | Private, real pension data: needs a demo mode first, like the finance dashboard |

The stills of `isfp`, `radar`, `chip`, `contract`, `beton`, `malen`, `vessel` and `value` are older than
2026-12-12; their origin is not recorded.

## 3D games: filmed picture by picture on the desktop PC

The cloud has no GPU, so the 3D games need a session on the PC. Nobody has to play or record: a script
drives the real game, hides its display, sets a camera and saves one 1920x1200 picture per step, 30 for
each second of the clip. `cut()` in `lib.mjs` turns the pictures into the clip, `cover()` one of them into
the still. The speed of the PC therefore does not matter, and a run repeats closely.

- Places, models, effects and game rules are the games' own. Staged are the camera, a little more light,
  and who starts where.
- Nothing is changed in the game folders. Changes the filming needs happen in the browser
  (Ruinenstadt), in a script outside the project (Toy Kart Racer) or in a private copy (Winzig).
- Run one game at a time. `GODOT` and `UNITY` point to the installed programs, `PROJECTS_DIR` to the
  folder with the games if this checkout is not next to them.
- In the cloud `webgl-fps.mjs` measures how fast a WebGL game runs there. Ruinenstadt and Silicon Dawn:
  about 4 pictures a second, too slow for a clip (limit 15).
- In a git worktree Playwright may be missing: `npm i playwright` in `tools/capture/` (git-ignored) helps.

## How a capture run works

Everything is in `tools/capture/` (Node with Playwright, ffmpeg, Python with Pillow for sheets).

1. Clone the project repos next to this repo (same parent folder), or set `PROJECTS_DIR`.
   `repoDir()` in `lib.mjs` also finds read-only clones under `<parent>/johakunath/<name>`.
2. Build where needed: Vessel (`Bottlesort`) and the estimator (`Appreciation-estimator`) with
   `npm ci && npx vite build --base ./`; Kiezradar with `pnpm install && pnpm build`, then
   `PORT=8111 pnpm start`. The others are plain static folders.
3. Run a script from `tools/capture/`, e.g. `node beton.mjs`. Each script serves the project
   locally, drives it with headless Chromium at 960x600, records with the Chrome screencast and
   encodes with ffmpeg into `tools/capture/out/` (git-ignored).
4. Look before you ship: `bash frames.sh out/beton.mp4 0.5 4 7.9` pulls frames,
   `python3 sheet.py out/sheet.jpg 3 <images>` makes a contact sheet.
5. Copy finished files into `assets/shots/` and `assets/clips/`, set `shot` and `clip` in
   `projects.js`, run `node shelf.mjs`, update the status table above.

## Learnings per project

- **Recipe Compass:** results need an OpenAI key. `recipe.mjs` sets a dummy key and answers the API
  call itself with five invented dishes, streamed like the real API. Openverse photo search answers
  429 to automated requests, so the script switches to the built-in category photos. The quiz has
  eight questions; the clip starts at question 5 to fit 8 seconds.
- **Betongold Tycoon:** never record the start dialog (preset household figures). The script submits
  it first and waits for the "Neues Spiel" toast to fade.
- **Wärmewende Tycoon (version 2, 3D):** made on the desktop PC. The script starts the game's dev
  server, lets a scripted player run the company until 23 November (seeded, so the run repeats) and
  records while the first snow falls. `node waerme.mjs clip 262 7` made the current files. The news
  list and pop-ups are hidden because they name joke companies.
- **Ich will malen:** sky and ground of the T. rex picture are one region. Tap points are fixed
  coordinates; re-check them if the picture or the dock changes.
- **Vessel:** levels need 22 or more moves. The script plays the first moves off camera and records
  the last seven pours.
- **iSFP-Schnellcheck:** step 01 shows a placeholder street address in the form; keep it out of frame.
- **Contracting site:** footer and contact block show an e-mail and a street address; the clip
  stays at the top and uses the design switcher.
- **Ruinenstadt Berlin:** four boss fights seen from above, like the game's own camera: the big
  clockwork robot and the World Clock at Alexanderplatz, the T. rex in the Spreepark, the neon square at the
  Brandenburg Gate. Johannes chose the view (2026-12-15): low or flat angles make the game look worse.
  The still is picture 39 of the robot fight. In the browser only, the robots' hammer-and-sickle plate is
  left plain red and the white hit flash is turned down, or the bosses flicker white. Drawing and saving
  must happen in one step, or the picture is black. Readable text is only the game's own signs.
- **Silicon Dawn:** the game's automatic player builds the whole campaign, shown as a time-lapse. The
  news list would tint the picture during heatwaves, so the script empties it.
- **Toy Kart Racer:** only the paper animals drive, and the name labels are hidden. The jump is filmed at
  half speed (`fps: 60`).
- **Winzig im Altbau:** runs in a copy of the project under another product name, because the game saves to
  a folder named after the product. The cat only walks past: its hunting pose does not look right from
  below, and the game shows a "!" over it.

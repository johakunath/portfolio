# Captures: stills and clips for the shelf

Status of every shelf tile and how its media were made. The specs (size, length, codec, file size)
are in the header of `projects.js` and in `docs/CAPTURE-PROMPT.md`; the privacy rules are in the
prompt. Last run: 2026-12-12, cloud session, contact sheet in `docs/captures-sheet.jpg`. Wärmewende
Tycoon was redone on the desktop PC on 2026-12-14.

## Status

| Project (slug) | Still | Clip | Script | Open |
|---|---|---|---|---|
| iSFP-Schnellcheck (`isfp`) | yes | yes, 7.6 s | `isfp.mjs` | |
| Köpenick Kiezradar (`radar`) | yes | yes, 7.2 s | `radar.mjs` | Feed changes daily: check frames for personal names on every re-capture |
| Ruinenstadt Berlin (`ruin`) | yes | no | `webgl-fps.mjs` (test only) | Clip on the desktop PC |
| Silicon Dawn (`chip`) | yes | no | `webgl-fps.mjs` (test only) | Clip on the desktop PC |
| Contracting concept site (`contract`) | yes | yes, 6.7 s | `contract.mjs` | |
| Betongold Tycoon (`beton`) | yes | yes, 8.0 s | `beton.mjs` | |
| Wärmewende Tycoon (`waerme`) | yes, version 2 | yes, 8.0 s, version 2 | `waerme.mjs` | Needs a GPU and the local folder `WaermewendeTycoon2` |
| Ich will malen (`malen`) | yes | yes, 8.0 s | `malen.mjs` | |
| Vessel (`vessel`) | yes | yes, 8.0 s | `vessel.mjs` | |
| Wertsteigerung estimator (`value`) | yes | yes, 7.3 s | `value.mjs` | |
| Recipe Compass (`recipe`) | yes | yes, 8.0 s | `recipe.mjs` | AI answer is stubbed (see below) |
| Winzig im Altbau (`winzig`) | no | no | | No repo in `projects.js` yet; needs one, or captures from Johannes |
| Toy Kart Racer (`kart`) | yes, from a PC screenshot | no | `kart-still.py` | Clip on the desktop PC |
| Finance dashboard (`finance`) | no | no | | Needs a demo mode with invented data first, built in its own repo |

Stills that existed before 2026-12-12 (all except Recipe Compass and Toy Kart Racer) were not
re-made; their origin is not recorded.

## Desktop PC captures (Johannes)

The cloud has no GPU, so these need the PC: clips for Ruinenstadt Berlin, Silicon Dawn and Toy Kart
Racer. Easiest way: start the game, record about ten seconds of real play with OBS Studio (free) or
the Xbox Game Bar (Win+Alt+R), and drop the video file into a chat. An agent then cuts and encodes
it to the spec and opens the pull request.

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
- **3D games:** `node webgl-fps.mjs <repo> dist '<query>' <name> <wait ms>` measures the frame rate
  under SwiftShader. Both were about 4 fps (limit for a clip: 15).
- **Toy Kart Racer:** the still is cropped from `docs/img/moment-wohnzimmer.png` in the toy-racer
  repo by `kart-still.py`, which also cuts the player name label (it showed a brand name).
